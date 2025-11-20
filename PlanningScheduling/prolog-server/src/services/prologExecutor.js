const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs').promises;
const os = require('os');
const config = require('../../config/server.config');

class PrologExecutor {
  /**
   * Executes a Prolog query with timeout
   * @param {string} scriptFile - Path to Prolog script (relative to scriptsDir)
   * @param {string} query - Prolog query to execute
   * @param {number} timeout - Timeout in milliseconds
   * @returns {Promise<string>} - Prolog output
   */
  async executePrologQuery(scriptFile, query, timeout = config.prolog.timeoutMs) {
    return new Promise((resolve, reject) => {
      // __dirname is src/services, go up to prolog-server, then to ../prolog
      const scriptPath = path.join(__dirname, '..', '..', config.prolog.scriptsDir, scriptFile);
      
      const args = [
        '-q',           // Quiet mode (no banner)
        '-t', 'halt',   // Halt after execution
        '-s', scriptPath,
        '-g', query
      ];
      
      console.log(`Executing: ${config.prolog.executablePath} ${args.join(' ')}`);
      
      const process = spawn(config.prolog.executablePath, args);
      
      let stdout = '';
      let stderr = '';
      let timeoutId;
      let killed = false;
      
      // Set timeout
      timeoutId = setTimeout(() => {
        killed = true;
        process.kill('SIGKILL');
        reject(new Error(`Prolog execution timeout after ${timeout}ms`));
      }, timeout);
      
      // Capture stdout
      process.stdout.on('data', (data) => {
        stdout += data.toString();
      });
      
      // Capture stderr
      process.stderr.on('data', (data) => {
        stderr += data.toString();
      });
      
      // Handle process exit
      process.on('close', (code) => {
        clearTimeout(timeoutId);
        
        if (killed) return; // Already handled by timeout
        
        if (code !== 0) {
          const error = new Error(`Prolog process exited with code ${code}`);
          error.type = 'PROLOG_ERROR';
          error.stderr = stderr;
          return reject(error);
        }
        
        resolve(stdout.trim());
      });
      
      // Handle spawn errors
      process.on('error', (err) => {
        clearTimeout(timeoutId);
        reject(err);
      });
    });
  }
  
  /**
   * Parse Prolog output (JSON or Prolog term)
   * @param {string} output - Raw Prolog output
   * @returns {object} - Parsed result
   */
  parseOutput(output) {
    try {
      // Try JSON first
      return JSON.parse(output);
    } catch (e) {
      // Fallback to Prolog term parsing
      return this.parsePrologTerm(output);
    }
  }
  
  /**
   * Parse Prolog term: schedule([assignment(...),...], TotalDelay)
   * @param {string} output - Prolog term string
   * @returns {object} - Parsed assignments and total delay
   */
  parsePrologTerm(output) {
    // Match schedule([...], TotalDelay)
    const scheduleMatch = output.match(/schedule\(\[(.*?)\],\s*(\d+)\)/s);
    
    if (!scheduleMatch) {
      const error = new Error('Could not parse Prolog output format');
      error.type = 'PARSE_ERROR';
      error.output = output;
      throw error;
    }
    
    const assignmentsStr = scheduleMatch[1];
    const totalDelay = parseInt(scheduleMatch[2]);
    
    const assignments = this.parseAssignments(assignmentsStr);
    
    return {
      assignments,
      totalDelay,
      vesselsScheduled: assignments.length
    };
  }
  
  /**
   * Parse assignment terms
   * @param {string} str - String with assignment(...) terms
   * @returns {array} - Array of assignment objects
   */
  parseAssignments(str) {
    const assignments = [];
    // Match assignment(va,6,12,12,0) or assignment('va',6,12,12,0)
    const regex = /assignment\(\s*'?([^',\s]+)'?,\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+)\s*\)/g;
    
    let match;
    while ((match = regex.exec(str)) !== null) {
      assignments.push({
        vesselId: match[1],
        startTime: parseInt(match[2]),
        endTime: parseInt(match[3]),
        desiredEnd: parseInt(match[4]),
        delay: parseInt(match[5])
      });
    }
    
    return assignments;
  }
  
  /**
   * Convert vessels DTO to Prolog list format
   * Format: [navio(VesselRef, ArrivalTime, UnloadingTime, LoadingTime), ...]
   * @param {string} date - Date in YYYY-MM-DD format
   * @param {array} vessels - Array of vessel objects
   * @returns {string} - Prolog list
   */
  vesselsToPrologList(date, vessels) {
    const navioTerms = vessels.map(vessel => {
      // Convert ISO 8601 to hours since midnight
      const arrivalHours = Math.floor(this.isoToHoursSinceMidnight(vessel.arrivalTime));
      
      // Assume operation is split 50/50 between unload and load for simplicity
      const unloadingHours = Math.floor(vessel.operationDurationHours / 2);
      const loadingHours = vessel.operationDurationHours - unloadingHours;
      
      return `navio(${vessel.vesselId},${arrivalHours},${unloadingHours},${loadingHours})`;
    });
    
    return `[${navioTerms.join(',')}]`;
  }
  
  /**
   * Convert ISO 8601 datetime to hours since midnight
   * @param {string} isoString - ISO 8601 datetime
   * @returns {number} - Hours since midnight
   */
  isoToHoursSinceMidnight(isoString) {
    const date = new Date(isoString);
    return date.getUTCHours() + date.getUTCMinutes() / 60;
  }
  
  /**
   * Write facts to temporary file and return path
   */
  async writeTempFacts(facts) {
    const tempPath = path.join(os.tmpdir(), `vessels_${Date.now()}.pl`);
    await fs.writeFile(tempPath, facts, 'utf8');
    return tempPath;
  }
  
  /**
   * Compute optimal schedule
   */
  async computeOptimalSchedule(date, vessels) {
    const startTime = Date.now();
    
    const naviosList = this.vesselsToPrologList(date, vessels);
    const query = `NaviosList = ${naviosList}, optimal_with_assignments(NaviosList, Assignments, TotalDelay), write_canonical(schedule(Assignments, TotalDelay))`;
    
    const output = await this.executePrologQuery('vessel_scheduling.pl', query);
    const result = this.parseOutput(output);
    
    return {
      success: true,
      algorithm: 'optimal',
      result,
      computationTimeMs: Date.now() - startTime
    };
  }
  
  /**
   * Compute heuristic schedule
   * @param {string} date - Date string
   * @param {Array} vessels - Vessel list
   * @param {string} heuristicName - Heuristic name: eat, spt, lpt, fcf, minslack, edd
   */
  async computeHeuristicSchedule(date, vessels, heuristicName = 'eat') {
    const startTime = Date.now();
    
    // Map heuristic names to Prolog predicate names
    const heuristicMap = {
      'eat': 'heuristic_eat_with_assignments',
      'edt': 'heuristic_edt_with_assignments',
      'spt': 'heuristic_spt_with_assignments',
      'mst': 'heuristic_minslack_with_assignments',
      'lpt': 'heuristic_lpt_with_assignments',
      'fcf': 'heuristic_fcf_with_assignments',
      'minslack': 'heuristic_minslack_with_assignments',
      'edd': 'heuristic_edd_with_assignments',
      'spt_improved': 'heuristic_spt_improved_with_assignments',
      'custom': 'heuristic_custom_weighted_with_assignments'
    };
    
    const predicateName = heuristicMap[heuristicName.toLowerCase()] || heuristicMap['eat'];
    
    const naviosList = this.vesselsToPrologList(date, vessels);
    const query = `NaviosList = ${naviosList}, ${predicateName}(NaviosList, Assignments, TotalDelay), write_canonical(schedule(Assignments, TotalDelay))`;
    
    const output = await this.executePrologQuery('vessel_scheduling.pl', query);
    const result = this.parseOutput(output);
    
    return {
      success: true,
      algorithm: `heuristic-${heuristicName}`,
      result,
      computationTimeMs: Date.now() - startTime
    };
  }
  
  /**
   * Compute multi-crane schedule
   */
  async computeMultiCraneSchedule(date, vessels) {
    const startTime = Date.now();
    let tempFile = null;
    
    try {
      const facts = this.vesselsToPrologFacts(date, vessels);
      tempFile = await this.writeTempFacts(facts);
      
      const query = `consult('${tempFile.replace(/\\/g, '/')}'), multi_crane_scheduling(Schedule, TotalDelay), write_canonical(schedule(Schedule, TotalDelay))`;
      
      const output = await this.executePrologQuery('multicranes/multi_crane_scheduling.pl', query);
      const result = this.parseOutput(output);
      
      return {
        success: true,
        algorithm: 'multi-crane',
        result,
        computationTimeMs: Date.now() - startTime
      };
    } finally {
      if (tempFile) {
        await fs.unlink(tempFile).catch(() => {});
      }
    }
  }
}

module.exports = new PrologExecutor();
