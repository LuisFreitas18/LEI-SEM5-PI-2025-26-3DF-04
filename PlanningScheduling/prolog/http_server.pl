% ============================================================================
% HTTP Server for Vessel Scheduling (Prolog Native)
% ============================================================================
% This server provides REST API endpoints to execute scheduling algorithms
% Built with SWI-Prolog HTTP libraries
% ============================================================================

:- use_module(library(http/thread_httpd)).
:- use_module(library(http/http_dispatch)).
:- use_module(library(http/http_json)).
:- use_module(library(http/http_cors)).
:- use_module(library(http/http_parameters)).
:- use_module(library(http/json)).
:- use_module(library(http/json_convert)).

% Load scheduling algorithms
:- consult('vessel_scheduling.pl').
:- consult('genetic_algorithm.pl').

% ============================================================================
% Server Configuration
% ============================================================================

server_port(8080).
server_host('localhost').

% ============================================================================
% HTTP Route Definitions
% ============================================================================

:- http_handler(root(.), handle_root, []).
:- http_handler(root(health), handle_health, []).
:- http_handler(root('api/scheduling/optimal'), handle_optimal, [method(post)]).
:- http_handler(root('api/scheduling/heuristic/eat'), handle_heuristic_eat, [method(post)]).
:- http_handler(root('api/scheduling/heuristic/edt'), handle_heuristic_edt, [method(post)]).
:- http_handler(root('api/scheduling/heuristic/spt'), handle_heuristic_spt, [method(post)]).
:- http_handler(root('api/scheduling/heuristic/mst'), handle_heuristic_mst, [method(post)]).
:- http_handler(root('api/scheduling/heuristic/spt_improved'), handle_heuristic_spt_improved, [method(post)]).
:- http_handler(root('api/scheduling/heuristic/custom'), handle_heuristic_custom, [method(post)]).
:- http_handler(root('api/scheduling/compare'), handle_compare, [method(post)]).
:- http_handler(root('api/scheduling/multi-crane'), handle_multi_crane, [method(post)]).
:- http_handler(root('api/scheduling/genetic'), handle_genetic, [method(post)]).
:- http_handler(root('api/scheduling/auto-select'), handle_auto_select, [method(post)]).
:- http_handler(root('api/scheduling/info'), handle_info, []).

% ============================================================================
% CORS Configuration
% ============================================================================

% Enable CORS for all endpoints
:- set_setting(http:cors, [*]).

% ============================================================================
% Route Handlers
% ============================================================================

% Root endpoint
handle_root(_Request) :-
    reply_json_dict(_{
        name: "Prolog Scheduling Server",
        version: "1.0.0",
        description: "Native Prolog HTTP server for vessel scheduling algorithms",
        endpoints: _{
            health: "/health",
            info: "/api/scheduling/info",
            optimal: "POST /api/scheduling/optimal",
            heuristic: "POST /api/scheduling/heuristic/{name}",
            compare: "POST /api/scheduling/compare"
        }
    }).

% Health check endpoint
handle_health(_Request) :-
    get_time(Timestamp),
    statistics(cputime, CPUTime),
    reply_json_dict(_{
        status: "healthy",
        timestamp: Timestamp,
        uptime: CPUTime,
        prolog_version: "SWI-Prolog"
    }).

% Info endpoint
handle_info(_Request) :-
    reply_json_dict(_{
        success: true,
        algorithms: [
            _{
                name: "optimal",
                description: "Branch and bound - finds globally optimal solution",
                complexity: "Exponential O(n!)",
                endpoint: "/api/scheduling/optimal"
            },
            _{
                name: "eat",
                description: "Early Arrival Time - greedy heuristic",
                complexity: "O(n log n)",
                endpoint: "/api/scheduling/heuristic/eat"
            },
            _{
                name: "edt",
                description: "Early Departure Time - greedy heuristic",
                complexity: "O(n log n)",
                endpoint: "/api/scheduling/heuristic/edt"
            },
            _{
                name: "spt",
                description: "Shortest Processing Time - greedy heuristic",
                complexity: "O(n log n)",
                endpoint: "/api/scheduling/heuristic/spt"
            },
            _{
                name: "mst",
                description: "Minimum Slack Time - greedy heuristic",
                complexity: "O(n log n)",
                endpoint: "/api/scheduling/heuristic/mst"
            },
            _{
                name: "spt_improved",
                description: "SPT Improved - enhanced greedy heuristic",
                complexity: "O(n log n)",
                endpoint: "/api/scheduling/heuristic/spt_improved"
            },
            _{
                name: "custom",
                description: "Custom Weighted - weighted combination heuristic",
                complexity: "O(n log n)",
                endpoint: "/api/scheduling/heuristic/custom"
            },
            _{
                name: "genetic",
                description: "Genetic Algorithm - evolutionary optimization",
                complexity: "O(popSize × generations × n)",
                endpoint: "/api/scheduling/genetic"
            },
            _{
                name: "auto-select",
                description: "Automatic algorithm selection based on problem size",
                complexity: "Adaptive",
                endpoint: "/api/scheduling/auto-select"
            }
        ]
    }).

% Optimal scheduling endpoint
handle_optimal(Request) :-
    http_read_json_dict(Request, JsonIn),
    get_time(StartTime),
    
    % Extract vessels list
    Vessels = JsonIn.vessels,
    
    % Extract multiCrane flag (default false)
    (   get_dict(multiCrane, JsonIn, MultiCrane)
    ->  true
    ;   MultiCrane = false
    ),
    
    % Convert JSON vessels to Prolog format
    json_vessels_to_prolog(Vessels, NaviosList),
    
    % Call optimal algorithm with multi-crane support
    (   optimal_with_assignments(NaviosList, MultiCrane, Assignments, TotalDelay)
    ->  get_time(EndTime),
        TimeMs is (EndTime - StartTime) * 1000,
        ComputationTime is max(1, round(TimeMs)),
        assignments_to_dicts(Assignments, AssignmentDicts),
        length(AssignmentDicts, NumVessels),
        reply_json_dict(_{
            success: true,
            algorithm: "optimal",
            result: _{
                assignments: AssignmentDicts,
                totalDelay: TotalDelay,
                vesselsScheduled: NumVessels
            },
            computationTimeMs: ComputationTime,
            multiCrane: MultiCrane
        })
    ;   reply_json_dict(_{
            success: false,
            error: "Failed to compute optimal schedule"
        }, [status(500)])
    ).

% Heuristic scheduling endpoints
handle_heuristic_eat(Request) :-
    http_read_json_dict(Request, JsonIn),
    execute_heuristic(JsonIn, 'eat').

handle_heuristic_edt(Request) :-
    http_read_json_dict(Request, JsonIn),
    execute_heuristic(JsonIn, 'edt').

handle_heuristic_spt(Request) :-
    http_read_json_dict(Request, JsonIn),
    execute_heuristic(JsonIn, 'spt').

handle_heuristic_mst(Request) :-
    http_read_json_dict(Request, JsonIn),
    execute_heuristic(JsonIn, 'mst').

handle_heuristic_spt_improved(Request) :-
    http_read_json_dict(Request, JsonIn),
    execute_heuristic(JsonIn, 'spt_improved').

handle_heuristic_custom(Request) :-
    http_read_json_dict(Request, JsonIn),
    execute_heuristic(JsonIn, 'custom').

% Compare all heuristics endpoint
% Multi-crane scheduling endpoint (US 3.4.5)
handle_multi_crane(Request) :-
    handle_multi_crane_impl(Request).

handle_multi_crane_impl(Request) :-
    http_read_json_dict(Request, JsonIn),
    get_time(StartTime),
    
    Vessels = JsonIn.vessels,
    json_vessels_to_prolog(Vessels, NaviosList),
    
    % Step 1: Single-crane using EAT
    heuristic_eat_with_assignments(NaviosList, SingleAssignments, SingleDelay),
    assignments_to_dicts(SingleAssignments, SingleScheduleDicts),
    length(SingleScheduleDicts, NumVessels),
    
    % Step 2: Multi-crane using actual parallel algorithm
    retractall(vessel(_, _, _, _, _)),  % Remove static dataset vessels
    assertz_navios(NaviosList),
    convert_navios_to_vessels(Vessels, NaviosList),
    findall(V, vessel(V, _, _, _, _), VesselIds),
    multicrane_temporization(VesselIds, MultiSchedule, CraneAllocs),
    multicrane_delays(MultiSchedule, MultiDelay),
    multicrane_schedule_to_dicts(MultiSchedule, MultiScheduleDicts),
    crane_allocs_to_dicts(CraneAllocs, CraneAllocDicts),
    retractall(navio(_, _, _, _)),
    retractall(vessel(_, _, _, _, _)),
    
    get_time(EndTime),
    TimeMs is (EndTime - StartTime) * 1000,
    ComputationTime is max(1, round(TimeMs)),
    
    reply_json_dict(_{
        success: true,
        singleCraneDelay: SingleDelay,
        multiCraneDelay: MultiDelay,
        result: _{
            assignments: SingleScheduleDicts,
            totalDelay: SingleDelay,
            vesselsScheduled: NumVessels
        },
        multiCraneSchedule: MultiScheduleDicts,
        craneAllocations: CraneAllocDicts,
        computationTimeMs: ComputationTime
    }).

handle_compare(Request) :-
    http_read_json_dict(Request, JsonIn),
    get_time(StartTime),
    
    Vessels = JsonIn.vessels,
    json_vessels_to_prolog(Vessels, NaviosList),
    
    % Execute all heuristics (single-crane mode for comparison)
    Heuristics = ['eat', 'edt', 'spt', 'mst', 'spt_improved', 'custom'],
    findall(
        HName-Result,
        (
            member(HName, Heuristics),
            execute_heuristic_internal(NaviosList, HName, false, Result)
        ),
        Results
    ),
    
    get_time(EndTime),
    TotalTime is round((EndTime - StartTime) * 1000),
    
    % Convert results to dict
    results_to_dict(Results, ResultsDict),
    
    reply_json_dict(_{
        success: true,
        results: ResultsDict,
        totalComputationTimeMs: TotalTime
    }).

% Genetic Algorithm endpoint (US 4.3.1)
handle_genetic(Request) :-
    (   catch(
            handle_genetic_impl(Request),
            Error,
            (
                format(atom(ErrorMsg), 'Exception: ~w', [Error]),
                reply_json_dict(_{
                    success: false,
                    error: ErrorMsg
                }, [status(500)])
            )
        )
    ;   % If it fails (not exception), return generic error
        reply_json_dict(_{
            success: false,
            error: "Genetic algorithm computation failed"
        }, [status(500)])
    ),
    !.  % Cut to prevent backtracking

handle_genetic_impl(Request) :-
    http_read_json_dict(Request, JsonIn),
    get_time(StartTime),
    
    % Extract vessels and parameters
    get_dict(vessels, JsonIn, Vessels),
    json_vessels_to_prolog(Vessels, NaviosList),
    
    % Extract GA parameters (with defaults)
    (   get_dict(parameters, JsonIn, Params)
    ->  (get_dict(populationSize, Params, PopSize) ; PopSize = 50),
        (get_dict(generations, Params, NumGens) ; NumGens = 100),
        (get_dict(mutationRate, Params, MutRate) ; MutRate = 0.1),
        (get_dict(maxTime, Params, MaxTime) ; MaxTime = 30)
    ;   % Default parameters
        PopSize = 50,
        NumGens = 100,
        MutRate = 0.1,
        MaxTime = 30
    ),
    
    % Extract multiCrane flag (default false)
    (   get_dict(multiCrane, JsonIn, MultiCrane)
    ->  true
    ;   MultiCrane = false
    ),
    
    % Run genetic algorithm with multi-crane support
    (   genetic_algorithm(NaviosList, [PopSize, NumGens, MutRate, MaxTime], MultiCrane, BestSeq, BestDelay, GATime)
    ->  true
    ;   throw(error(ga_failed, 'Genetic algorithm did not produce result'))
    ),
    
    % Validate sequence is not empty
    (   BestSeq = []
    ->  throw(error(empty_sequence, 'Genetic algorithm returned empty sequence'))
    ;   true
    ),
    
    % DEBUG: Check if navios are still in database
    findall(N, navio(N,_,_,_), NaviosInDB),
    (   NaviosInDB = []
    ->  throw(error(no_navios_in_db, 'No navio/4 facts in database after GA'))
    ;   true
    ),
    
    % Convert sequence to assignments
    (   sequence_to_assignments_ga(BestSeq, NaviosList, MultiCrane, Assignments)
    ->  true
    ;   throw(error(conversion_failed, 'Failed to convert sequence to assignments'))
    ),
    
    (   assignments_to_dicts(Assignments, AssignmentDicts)
    ->  true
    ;   throw(error(dict_conversion_failed, 'Failed to convert assignments to dicts'))
    ),
    
    length(AssignmentDicts, NumVessels),
    
    % Cleanup navio/4 facts after conversion
    retractall(navio(_,_,_,_)),
    
    get_time(EndTime),
    TotalTimeMs is round((EndTime - StartTime) * 1000),
    
    reply_json_dict(_{
        success: true,
        algorithm: "genetic",
        result: _{
            assignments: AssignmentDicts,
            totalDelay: BestDelay,
            vesselsScheduled: NumVessels
        },
        computationTimeMs: TotalTimeMs,
        parameters: _{
            populationSize: PopSize,
            generations: NumGens,
            mutationRate: MutRate,
            maxTimeSeconds: MaxTime,
            actualGATime: GATime
        },
        multiCrane: MultiCrane
    }).

% ============================================================================
% AUTO-SELECT ALGORITHM ENDPOINT (US 4.3.2)
% ============================================================================

% Automatic algorithm selection based on problem size and time constraints
handle_auto_select(Request) :-
    catch(
        handle_auto_select_impl(Request),
        Exception,
        (
            format(user_error, '~n[AUTO-SELECT ERROR] Exception: ~w~n', [Exception]),
            reply_json_dict(_{
                success: false,
                error: "Auto-selection failed"
            }, [status(500)])
        )
    ).

handle_auto_select_impl(Request) :-
    http_read_json_dict(Request, JsonIn),
    get_time(StartTime),
    
    % Extract vessels and parameters
    get_dict(vessels, JsonIn, Vessels),
    json_vessels_to_prolog(Vessels, NaviosList),
    length(NaviosList, NumVessels),
    
    % Extract time constraint (default 30 seconds)
    (   get_dict(maxTimeSeconds, JsonIn, MaxTime)
    ->  true
    ;   MaxTime = 30
    ),
    
    % Extract multiCrane flag (default false)
    (   get_dict(multiCrane, JsonIn, MultiCrane)
    ->  true
    ;   MultiCrane = false
    ),
    
    % Select algorithm based on problem size
    select_algorithm(NumVessels, MaxTime, SelectedAlgo, Reason),
    
    % Execute selected algorithm
    (   SelectedAlgo = optimal
    ->  optimal_with_assignments(NaviosList, MultiCrane, Assignments, TotalDelay),
        AlgoName = "optimal"
    ;   SelectedAlgo = genetic
    ->  % Use genetic algorithm with adaptive parameters
        (   NumVessels =< 5
        ->  PopSize = 30, NumGens = 50
        ;   NumVessels =< 10
        ->  PopSize = 50, NumGens = 80
        ;   PopSize = 50, NumGens = 100
        ),
        genetic_algorithm(NaviosList, [PopSize, NumGens, 0.1, MaxTime], MultiCrane, BestSeq, TotalDelay, _GATime),
        sequence_to_assignments_ga(BestSeq, NaviosList, MultiCrane, Assignments),
        AlgoName = "genetic"
    ;   % heuristic (custom weighted is usually best)
        heuristic_with_assignments_navios('custom', NaviosList, MultiCrane, Assignments, TotalDelay),
        AlgoName = "heuristic_custom"
    ),
    
    % Convert to response format
    assignments_to_dicts(Assignments, AssignmentDicts),
    length(AssignmentDicts, VesselsScheduled),
    
    % Cleanup navio/4 facts if needed
    retractall(navio(_,_,_,_)),
    
    get_time(EndTime),
    TotalTimeMs is round((EndTime - StartTime) * 1000),
    
    reply_json_dict(_{
        success: true,
        algorithm: AlgoName,
        selectedAlgorithm: AlgoName,
        selectionReason: Reason,
        result: _{
            assignments: AssignmentDicts,
            totalDelay: TotalDelay,
            vesselsScheduled: VesselsScheduled
        },
        computationTimeMs: TotalTimeMs,
        problemSize: _{
            vessels: NumVessels,
            timeConstraint: MaxTime
        },
        multiCrane: MultiCrane
    }).

% Algorithm selection policy (US 4.3.2)
% Small instances (≤6 vessels) → Optimal
% Medium instances (7-15 vessels, <10s time) → Heuristic
% Large instances (>15 vessels or tight time) → Genetic
select_algorithm(NumVessels, _MaxTime, optimal, "Small problem size (≤6 vessels) - using optimal algorithm") :-
    NumVessels =< 6,
    !.

select_algorithm(NumVessels, MaxTime, heuristic, "Medium problem size (7-15 vessels) with sufficient time - using heuristic") :-
    NumVessels >= 7,
    NumVessels =< 15,
    MaxTime >= 10,
    !.

select_algorithm(NumVessels, _MaxTime, genetic, "Large problem size (>15 vessels) - using genetic algorithm") :-
    NumVessels > 15,
    !.

select_algorithm(_, MaxTime, genetic, "Tight time constraint (<10s) - using genetic algorithm") :-
    MaxTime < 10,
    !.

select_algorithm(_, _, heuristic, "Default case - using heuristic algorithm").

% ============================================================================
% Helper Predicates
% ============================================================================

% Execute heuristic with JSON input
execute_heuristic(JsonIn, HeuristicName) :-
    get_time(StartTime),
    Vessels = JsonIn.vessels,
    
    % Extract multiCrane flag (default false)
    (   get_dict(multiCrane, JsonIn, MultiCrane)
    ->  true
    ;   MultiCrane = false
    ),
    
    json_vessels_to_prolog(Vessels, NaviosList),
    
    (   execute_heuristic_internal(NaviosList, HeuristicName, MultiCrane, Result)
    ->  get_time(EndTime),
        TimeMs is (EndTime - StartTime) * 1000,
        ComputationTime is max(1, round(TimeMs)),
        reply_json_dict(_{
            success: true,
            algorithm: HeuristicName,
            result: Result,
            computationTimeMs: ComputationTime,
            multiCrane: MultiCrane
        })
    ;   reply_json_dict(_{
            success: false,
            error: "Failed to compute heuristic schedule"
        }, [status(500)])
    ).

% Execute heuristic algorithm with multi-crane support
execute_heuristic_internal(NaviosList, HeuristicName, MultiCrane, Result) :-
    get_time(Ti),
    heuristic_with_assignments_navios(HeuristicName, NaviosList, MultiCrane, Assignments, TotalDelay),
    get_time(Tf),
    TimeMs is (Tf - Ti) * 1000,
    ComputationTime is max(1, round(TimeMs)),
    assignments_to_dicts(Assignments, AssignmentDicts),
    % Count how many different cranes were used
    (   MultiCrane = true
    ->  findall(CraneId, member(assignment(_, _, _, _, CraneId), Assignments), CraneIds),
        sort(CraneIds, UniqueCranes),
        length(UniqueCranes, CraneCount)
    ;   CraneCount = 1
    ),
    Result = _{
        assignments: AssignmentDicts, 
        totalDelay: TotalDelay, 
        computationTimeMs: ComputationTime,
        cranesUsed: CraneCount
    }.

% Convert JSON vessels to Prolog navio/4 terms
json_vessels_to_prolog([], []).
json_vessels_to_prolog(Vessels, NaviosList) :-
    Vessels \= [],
    % Get first vessel's timestamp as base
    Vessels = [FirstVessel|_],
    FirstArrival = FirstVessel.arrivalTime,
    atom_string(FirstAtom, FirstArrival),
    parse_time(FirstAtom, iso_8601, BaseStamp),
    % Convert all vessels using the base timestamp
    json_vessels_with_base(Vessels, BaseStamp, NaviosList).

json_vessels_with_base([], _, []).
json_vessels_with_base([Vessel|Rest], BaseStamp, [navio(VesselId, Arrival, Unload, Load)|RestNavios]) :-
    VesselId = Vessel.vesselId,
    ArrivalTime = Vessel.arrivalTime,
    OperationDuration = Vessel.operationDurationHours,
    
    % Convert ISO 8601 to hours since base timestamp
    atom_string(ArrivalAtom, ArrivalTime),
    parse_time(ArrivalAtom, iso_8601, ArrivalStamp),
    % Calculate hours difference from base
    Arrival is floor((ArrivalStamp - BaseStamp) / 3600),
    
    % Split operation time (50/50 unload/load)
    Unload is floor(OperationDuration / 2),
    Load is OperationDuration - Unload,
    
    json_vessels_with_base(Rest, BaseStamp, RestNavios).

% Convert results list to dict
results_to_dict([], []).
results_to_dict([Name-Result|Rest], [Dict|RestDicts]) :-
    Dict = _{
        name: Name,
        delay: Result.totalDelay,
        time: Result.computationTimeMs,
        assignments: Result.assignments
    },
    results_to_dict(Rest, RestDicts).

% ============================================================================
% Server Start/Stop
% ============================================================================

% Start the HTTP server
start_server :-
    server_port(Port),
    server_host(Host),
    format('~nStarting HTTP server on ~w:~w...~n', [Host, Port]),
    catch(
        http_server(http_dispatch, [port(Port)]),
        Error,
        (format('ERROR: Failed to start server: ~w~n', [Error]), halt(1))
    ),
    format('~n🚀 Prolog HTTP Server running on ~w:~w~n', [Host, Port]),
    format('📊 Ready to accept scheduling requests~n~n'),
    format('Available endpoints:~n'),
    format('  GET  /health~n'),
    format('  GET  /api/scheduling/info~n'),
    format('  POST /api/scheduling/optimal~n'),
    format('  POST /api/scheduling/heuristic/{name}~n'),
    format('  POST /api/scheduling/compare~n'),
    format('  POST /api/scheduling/multi-crane~n'),
    format('  POST /api/scheduling/genetic (NEW - US 4.3.1)~n~n'),
    format('Press Ctrl+C to stop the server.~n~n'),
    wait_forever.

% Keep server running forever
wait_forever :-
    thread_get_message(_),
    wait_forever.

% Stop the server
stop_server :-
    server_port(Port),
    http_stop_server(Port, []).

% Convert GA sequence to assignments
% Convert GA sequence to assignments (supports multi-crane)
sequence_to_assignments_ga(Sequence, NaviosList, Assignments) :-
    sequence_to_assignments_ga(Sequence, NaviosList, false, Assignments).

sequence_to_assignments_ga(Sequence, NaviosList, MultiCrane, Assignments) :-
    (   MultiCrane = true
    ->  % Multi-crane mode - include crane allocations
        multicrane_temporization_list(Sequence, NaviosList, Triplets, CraneAllocs),
        triplets_to_assignments_with_cranes(Triplets, CraneAllocs, NaviosList, Assignments)
    ;   % Single-crane mode
        sequence_temporization_navios(Sequence, Triplets),
        triplets_to_assignments(Triplets, NaviosList, Assignments)
    ).

% Convert assignment/5 terms to dicts for JSON
assignments_to_dicts([], []).
assignments_to_dicts([assignment(VesselRef, StartUnloading, EndLoading, Delay)|Rest], [Dict|RestDicts]) :-
    Dict = _{
        vesselRef: VesselRef,
        startUnloadingTime: StartUnloading,
        endLoadingTime: EndLoading,
        delay: Delay
    },
    assignments_to_dicts(Rest, RestDicts).

% Convert assignment with crane info to dicts
assignments_to_dicts([assignment(VesselRef, StartUnloading, EndLoading, Delay, CraneId)|Rest], [Dict|RestDicts]) :-
    Dict = _{
        vesselRef: VesselRef,
        startUnloadingTime: StartUnloading,
        endLoadingTime: EndLoading,
        delay: Delay,
        craneId: CraneId
    },
    assignments_to_dicts(Rest, RestDicts).

% Convert multi-crane schedule to dicts
multicrane_schedule_to_dicts([], []).
multicrane_schedule_to_dicts([(V, Start, End)|Rest], [Dict|RestDicts]) :-
    % Calculate delay
    vessel(V, _, TDep, _, _),
    TActualDep is End + 1,
    (TActualDep > TDep ->
        Delay is TActualDep - TDep
    ;
        Delay = 0
    ),
    Dict = _{
        vesselRef: V,
        startUnloadingTime: Start,
        endLoadingTime: End,
        delay: Delay
    },
    multicrane_schedule_to_dicts(Rest, RestDicts).

% Convert crane allocations to dicts
crane_allocs_to_dicts([], []).
crane_allocs_to_dicts([crane(V, CraneNum, TStart, TEnd)|Rest], [Dict|RestDicts]) :-
    Dict = _{
        vesselRef: V,
        startTime: TStart,
        endTime: TEnd,
        numberOfCranes: 1,
        craneNumber: CraneNum
    },
    crane_allocs_to_dicts(Rest, RestDicts).

% Generate simple crane allocations (all vessels use crane 1)
generate_simple_crane_allocs([], []).
generate_simple_crane_allocs([Assignment|Rest], [Alloc|RestAllocs]) :-
    VesselRef = Assignment.vesselRef,
    Alloc = _{vesselRef: VesselRef, crane: 1},
    generate_simple_crane_allocs(Rest, RestAllocs).

% Convert navio/4 facts + JSON to vessel/5 facts
convert_navios_to_vessels([], []).
convert_navios_to_vessels([JsonVessel|RestJson], [navio(VId, TArrival, TUnload, TLoad)|RestNavios]) :-
    % Get desired departure from JSON
    DesiredDep = JsonVessel.desiredDepartureTime,
    atom_string(DepAtom, DesiredDep),
    parse_time(DepAtom, iso_8601, DepStamp),
    % Get arrival to calculate relative time
    ArrivalTime = JsonVessel.arrivalTime,
    atom_string(ArrAtom, ArrivalTime),
    parse_time(ArrAtom, iso_8601, BaseStamp),
    % TDeparture in hours from arrival
    TDeparture is floor((DepStamp - BaseStamp) / 3600) + TArrival,
    % Assert vessel/5 fact
    assertz(vessel(VId, TArrival, TDeparture, TUnload, TLoad)),
    convert_navios_to_vessels(RestJson, RestNavios).

% Assert vessels as vessel/5 facts from JSON and navio list
assertz_vessels_from_json([], []).
assertz_vessels_from_json([JsonVessel|RestJson], [navio(VId, TArrival, TUnload, TLoad)|RestNavios]) :-
    VId = JsonVessel.vesselId,
    DesiredDep = JsonVessel.desiredDepartureTime,
    atom_string(DepAtom, DesiredDep),
    parse_time(DepAtom, iso_8601, DepStamp),
    % Get base from arrival
    ArrivalTime = JsonVessel.arrivalTime,
    atom_string(ArrAtom, ArrivalTime),
    parse_time(ArrAtom, iso_8601, BaseStamp),
    % Calculate departure in hours
    TDeparture is floor((DepStamp - BaseStamp) / 3600) + TArrival,
    % Assert vessel/5 fact
    assertz(vessel(VId, TArrival, TDeparture, TUnload, TLoad)),
    assertz_vessels_from_json(RestJson, RestNavios).

% ============================================================================
% Server Initialization
% ============================================================================

% To start server, run: swipl -s http_server.pl -g start_server -t halt
% Or in interactive mode: swipl -s http_server.pl then call start_server.
