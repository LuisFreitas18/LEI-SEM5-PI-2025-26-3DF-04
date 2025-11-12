using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Linq;
using System.Text.Json;
using PortManagement.Domain.Shared;

namespace PortManagement.PlanningScheduling.Services
{
    public class PrologBridge
    {
        private readonly string _nodeExecutorPath;
        private readonly string _prologScriptPath;

        public PrologBridge()
        {
            var baseDir = Directory.GetCurrentDirectory();
            _nodeExecutorPath = Path.Combine(baseDir, "PlanningScheduling", "nodejs", "prolog-executor.js");
            _prologScriptPath = Path.Combine(baseDir, "PlanningScheduling", "prolog", "vessel_scheduling.pl");
        }

        private PrologExecutionResult ExecutePrologQuery(string query)
        {
            Console.WriteLine($"[PrologBridge] Executing query: {query}");
            Console.WriteLine($"[PrologBridge] Node executor: {_nodeExecutorPath}");
            Console.WriteLine($"[PrologBridge] Prolog script: {_prologScriptPath}");
            
            var startInfo = new ProcessStartInfo
            {
                FileName = "node",
                Arguments = $"\"{_nodeExecutorPath}\" \"{query}\" \"{_prologScriptPath}\"",
                RedirectStandardOutput = true,
                RedirectStandardError = true,
                UseShellExecute = false,
                CreateNoWindow = true
            };

            using var process = Process.Start(startInfo);
            var output = process.StandardOutput.ReadToEnd();
            var error = process.StandardError.ReadToEnd();
            process.WaitForExit();

            Console.WriteLine($"[PrologBridge] Exit code: {process.ExitCode}");
            Console.WriteLine($"[PrologBridge] Output: {output}");
            Console.WriteLine($"[PrologBridge] Error: {error}");

            if (process.ExitCode != 0)
            {
                throw new Exception($"Prolog execution failed: {error}");
            }

            return JsonSerializer.Deserialize<PrologExecutionResult>(output);
        }

        private string FormatVessels(List<VesselSchedulingDto> vessels)
        {
            var terms = vessels.Select(v => $"navio({v.VesselRef},{v.ArrivalTime},{v.UnloadingTime},{v.LoadingTime})");
            return $"[{string.Join(",", terms)}]";
        }

        private List<ScheduleTriplet> BuildSchedule(object[] sequence, List<VesselSchedulingDto> vessels)
        {
            var triplets = new List<ScheduleTriplet>();
            var currentTime = 0;

            foreach (var vesselIdObj in sequence)
            {
                // Handle both int and string vessel IDs
                var vesselId = vesselIdObj.ToString();
                var vessel = vessels.FirstOrDefault(v => v.VesselRef == vesselId);
                if (vessel == null) continue;

                var start = Math.Max(currentTime, vessel.ArrivalTime);
                var end = start + vessel.UnloadingTime + vessel.LoadingTime;

                triplets.Add(new ScheduleTriplet
                {
                    VesselRef = vesselId,
                    StartUnloadingTime = start,
                    EndLoadingTime = end,
                    Delay = Math.Max(0, end - vessel.ArrivalTime - vessel.UnloadingTime - vessel.LoadingTime)
                });

                currentTime = end;
            }

            return triplets;
        }

        public SchedulingResult RunOptimalScheduling(List<VesselSchedulingDto> vessels)
        {
            try
            {
                var vesselsProlog = FormatVessels(vessels);
                var query = $"obtain_seq_shortest_delay({vesselsProlog}, Seq, Delay), format('sequence(~w)~ndelay(~w)~n', [Seq, Delay])";
                var result = ExecutePrologQuery(query);

                return new SchedulingResult
                {
                    Algorithm = "Optimal",
                    Schedule = BuildSchedule(result.sequence, vessels),
                    TotalDelay = result.delay,
                    ComputationTime = result.executionTime / 1000.0,
                    Success = true
                };
            }
            catch (Exception ex)
            {
                return new SchedulingResult
                {
                    Algorithm = "Optimal",
                    Success = false,
                    ErrorMessage = ex.Message
                };
            }
        }

        public SchedulingResult RunHeuristicScheduling(List<VesselSchedulingDto> vessels, string heuristic)
        {
            try
            {
                var vesselsProlog = FormatVessels(vessels);
                var predicate = GetHeuristicPredicate(heuristic);
                var query = $"{predicate}({vesselsProlog}, Seq, Delay), format('sequence(~w)~ndelay(~w)~n', [Seq, Delay])";
                var result = ExecutePrologQuery(query);

                return new SchedulingResult
                {
                    Algorithm = heuristic.ToUpper(),
                    Schedule = BuildSchedule(result.sequence, vessels),
                    TotalDelay = result.delay,
                    ComputationTime = result.executionTime / 1000.0,
                    Success = true
                };
            }
            catch (Exception ex)
            {
                return new SchedulingResult
                {
                    Algorithm = heuristic,
                    Success = false,
                    ErrorMessage = ex.Message
                };
            }
        }

        public HeuristicsComparisonResult CompareAllHeuristics(List<VesselSchedulingDto> vessels)
        {
            var heuristics = new[] { "eat", "edt", "spt", "mst", "spt_improved", "custom" };
            var results = new List<HeuristicResult>();

            foreach (var heuristic in heuristics)
            {
                var result = RunHeuristicScheduling(vessels, heuristic);
                if (result.Success)
                {
                    results.Add(new HeuristicResult
                    {
                        Name = heuristic.ToUpper(),
                        Delay = result.TotalDelay,
                        Time = result.ComputationTime,
                        Schedule = result.Schedule
                    });
                }
            }

            var best = results.OrderBy(r => r.Delay).FirstOrDefault();
            return new HeuristicsComparisonResult
            {
                Results = results,
                BestHeuristic = best?.Name,
                BestDelay = best?.Delay ?? 0
            };
        }

        private string GetHeuristicPredicate(string heuristic)
        {
            return heuristic.ToLower() switch
            {
                "eat" => "heuristic_eat",
                "edt" => "heuristic_edt",
                "spt" => "heuristic_spt",
                "mst" => "heuristic_mst",
                "spt_improved" => "heuristic_spt_improved",
                "custom" => "heuristic_custom_weighted",
                _ => throw new ArgumentException($"Unknown heuristic: {heuristic}")
            };
        }
    }

    public class PrologExecutionResult
    {
        public bool success { get; set; }
        public object[] sequence { get; set; }  // Can be int[] or string[]
        public int delay { get; set; }
        public double executionTime { get; set; }
        public string error { get; set; }
        public string rawOutput { get; set; }
    }
}
