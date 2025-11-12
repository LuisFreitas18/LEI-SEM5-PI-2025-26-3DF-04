% IARTI 2025/2026 - Vessel Scheduling System
% Group: 3DF-04
% Sprint B - Unloading/Loading Operations

:- dynamic shortest_delay/2.
:- dynamic worst_delay/2.
:- dynamic all_delays/1.

% ============================================================================
% DATASET - Vessels Configuration
% vessel(VesselRef, ArrivalTime, DepartureTime, UnloadingTime, LoadingTime)
% ============================================================================

% Dataset 1 - Small (5 vessels)
vessel(va, 6, 63, 10, 16).
vessel(vb, 23, 50, 9, 7).
vessel(vc, 8, 40, 5, 12).
vessel(vd, 27, 40, 0, 8).
vessel(ve, 36, 70, 12, 0).

% Dataset 2 - Medium (10 vessels) - uncomment to test
%vessel(vf, 40, 60, 8, 6).
%vessel(vg, 52, 80, 9, 10).
%vessel(vi, 61, 90, 13, 8).
%vessel(vj, 74, 100, 7, 7).
%vessel(vk, 81, 110, 6, 8).

% Dataset 3 - Large (14 vessels) - uncomment to test
%vessel(vl, 90, 140, 22, 18).
%vessel(vm, 112, 140, 8, 7).
%vessel(vn, 82, 135, 13, 12).

% ============================================================================
% CORE PREDICATES (provided by professor)
% ============================================================================

% Converts a sequence of vessels into timed triplets
% sequence_temporization(+VesselsList, -TripletsList)
sequence_temporization(LV, SeqTriplets) :-
    sequence_temporization1(0, LV, SeqTriplets).

sequence_temporization1(EndPrevSeq, [V|LV], [(V, TInUnload, TEndLoad)|SeqTriplets]) :-
    vessel(V, TIn, _, TUnload, TLoad),
    (TIn > EndPrevSeq, !, TInUnload is TIn ; TInUnload is EndPrevSeq + 1),
    TEndLoad is TInUnload + TUnload + TLoad - 1,
    sequence_temporization1(TEndLoad, LV, SeqTriplets).

sequence_temporization1(_, [], []).

% Calculates sum of delays for a given schedule
% sum_delays(+TripletsList, -TotalDelay)
sum_delays([], 0).

sum_delays([(V, _, TEndLoad)|LV], S) :-
    vessel(V, _, TDep, _, _),
    TPossibleDep is TEndLoad + 1,
    (TPossibleDep > TDep, !, SV is TPossibleDep - TDep ; SV is 0),
    sum_delays(LV, SLV),
    S is SV + SLV.

% ============================================================================
% US 3.4.2 - OPTIMAL ALGORITHM (Generate all permutations)
% ============================================================================

% Main predicate - finds optimal schedule (minimum delay)
% obtain_seq_shortest_delay(-BestSchedule, -MinimumDelay)
obtain_seq_shortest_delay(SeqBetterTriplets, SShortestDelay) :-
    get_time(Ti),
    (obtain_seq_shortest_delay1 ; true),
    retract(shortest_delay(SeqBetterTriplets, SShortestDelay)),
    write('=== OPTIMAL SOLUTION ==='), nl,
    write('Best Sequence: '), write(SeqBetterTriplets), nl,
    write('Shortest Delay: '), write(SShortestDelay), write(' hours'), nl,
    get_time(Tf),
    T is Tf - Ti,
    write('Computation Time: '), write(T), write(' seconds'), nl,
    write('======================='), nl, !.

obtain_seq_shortest_delay1 :-
    asserta(shortest_delay(_, 100000)),
    findall(V, vessel(V, _, _, _, _), LV),!,
    permutation(LV, SeqV),
    sequence_temporization(SeqV, SeqTriplets),
    sum_delays(SeqTriplets, S),
    compare_shortest_delay(SeqTriplets, S),
    fail.

compare_shortest_delay(SeqTriplets, S) :-
    shortest_delay(_, SLower),
    ((S < SLower, !,
      retract(shortest_delay(_, _)),
      asserta(shortest_delay(SeqTriplets, S)))
    ; true).

% ============================================================================
% US 3.4.3 - COMPLEXITY STUDY
% ============================================================================

% Enhanced version that collects statistics
% complexity_study(-BestSchedule, -MinDelay, -MaxDelay, -AvgDelay, -Time)
complexity_study(SeqBest, SMin, SMax, SAvg, Time) :-
    get_time(Ti),
    retractall(shortest_delay(_, _)),
    retractall(worst_delay(_, _)),
    retractall(all_delays(_)),
    asserta(shortest_delay(_, 100000)),
    asserta(worst_delay(_, 0)),
    asserta(all_delays([])),
    
    findall(V, vessel(V, _, _, _, _), LV),
    length(LV, N),
    write('Analyzing '), write(N), write(' vessels...'), nl,
    
    (complexity_study_aux ; true),
    
    retract(shortest_delay(SeqBest, SMin)),
    retract(worst_delay(_, SMax)),
    retract(all_delays(AllDelays)),
    
    length(AllDelays, Total),
    sum_list(AllDelays, Sum),
    SAvg is Sum / Total,
    
    get_time(Tf),
    Time is Tf - Ti,
    
    write('=== COMPLEXITY STUDY RESULTS ==='), nl,
    write('Problem Size: '), write(N), write(' vessels'), nl,
    write('Total Solutions: '), write(Total), nl,
    write('Minimum Delay: '), write(SMin), write(' hours'), nl,
    write('Maximum Delay: '), write(SMax), write(' hours'), nl,
    write('Average Delay: '), format('~2f', [SAvg]), write(' hours'), nl,
    write('Computation Time: '), write(Time), write(' seconds'), nl,
    write('================================'), nl, !.

complexity_study_aux :-
    findall(V, vessel(V, _, _, _, _), LV),
    permutation(LV, SeqV),
    sequence_temporization(SeqV, SeqTriplets),
    sum_delays(SeqTriplets, S),
    
    % Update shortest
    shortest_delay(_, SMin),
    (S < SMin, !, 
     retract(shortest_delay(_, _)),
     asserta(shortest_delay(SeqTriplets, S))
    ; true),
    
    % Update worst
    worst_delay(_, SMax),
    (S > SMax, !,
     retract(worst_delay(_, _)),
     asserta(worst_delay(SeqTriplets, S))
    ; true),
    
    % Collect all delays
    retract(all_delays(List)),
    asserta(all_delays([S|List])),
    
    fail.

% ============================================================================
% US 3.4.4 - HEURISTICS
% ============================================================================

% ----- EAT: Early Arrival Time -----
heuristic_eat(SeqTriplets, SDelays, Time) :-
    get_time(Ti),
    findall((Arrival, V), vessel(V, Arrival, _, _, _), LAV),
    sort(LAV, LAVSorted),
    extract_vessels(LAVSorted, SeqV),
    sequence_temporization(SeqV, SeqTriplets),
    sum_delays(SeqTriplets, SDelays),
    get_time(Tf),
    Time is Tf - Ti,
    nl,
    write('--- EAT: Early Arrival Time ---'), nl,
    write('Sequence: '), write(SeqTriplets), nl,
    format('Delay: ~w hours | Time: ~8f seconds~n', [SDelays, Time]),
    nl, !.

% ----- EDT: Early Departure Time -----
heuristic_edt(SeqTriplets, SDelays, Time) :-
    get_time(Ti),
    findall((Departure, V), vessel(V, _, Departure, _, _), LDV),
    sort(LDV, LDVSorted),
    extract_vessels(LDVSorted, SeqV),
    sequence_temporization(SeqV, SeqTriplets),
    sum_delays(SeqTriplets, SDelays),
    get_time(Tf),
    Time is Tf - Ti,
    nl,
    write('--- EDT: Early Departure Time ---'), nl,
    write('Sequence: '), write(SeqTriplets), nl,
    format('Delay: ~w hours | Time: ~8f seconds~n', [SDelays, Time]),
    nl, !.

% ----- SPT: Shortest Processing Time -----
heuristic_spt(SeqTriplets, SDelays, Time) :-
    get_time(Ti),
    findall((PT, V), (vessel(V, _, _, TUnload, TLoad), PT is TUnload + TLoad), LPV),
    sort(LPV, LPVSorted),
    extract_vessels(LPVSorted, SeqV),
    sequence_temporization(SeqV, SeqTriplets),
    sum_delays(SeqTriplets, SDelays),
    get_time(Tf),
    Time is Tf - Ti,
    nl,
    write('--- SPT: Shortest Processing Time ---'), nl,
    write('Sequence: '), write(SeqTriplets), nl,
    format('Delay: ~w hours | Time: ~8f seconds~n', [SDelays, Time]),
    nl, !.

% ----- MST: Minimum Slack Time -----
heuristic_mst(SeqTriplets, SDelays, Time) :-
    get_time(Ti),
    findall((Slack, V), 
            (vessel(V, TArr, TDep, TUnload, TLoad), 
             Slack is TDep - TArr - TUnload - TLoad), 
            LSV),
    sort(LSV, LSVSorted),
    extract_vessels(LSVSorted, SeqV),
    sequence_temporization(SeqV, SeqTriplets),
    sum_delays(SeqTriplets, SDelays),
    get_time(Tf),
    Time is Tf - Ti,
    nl,
    write('--- MST: Minimum Slack Time ---'), nl,
    write('Sequence: '), write(SeqTriplets), nl,
    format('Delay: ~w hours | Time: ~8f seconds~n', [SDelays, Time]),
    nl, !.

% ----- IMPROVED SPT: Dynamic selection based on availability -----
heuristic_spt_improved(SeqTriplets, SDelays, Time) :-
    get_time(Ti),
    findall(V, vessel(V, _, _, _, _), AllVessels),
    spt_dynamic_schedule(0, AllVessels, SeqTriplets),
    sum_delays(SeqTriplets, SDelays),
    get_time(Tf),
    Time is Tf - Ti,
    nl,
    write('--- SPT Improved: Dynamic Selection ---'), nl,
    write('Sequence: '), write(SeqTriplets), nl,
    format('Delay: ~w hours | Time: ~8f seconds~n', [SDelays, Time]),
    nl, !.

spt_dynamic_schedule(_, [], []).
spt_dynamic_schedule(CurrentTime, Available, [(V, TStart, TEnd)|Rest]) :-
    % Find vessels that have already arrived
    findall((PT, V2), 
            (member(V2, Available),
             vessel(V2, TArr, _, TUnload, TLoad),
             TArr =< CurrentTime,
             PT is TUnload + TLoad),
            ArrivedVessels),
    
    % If no vessels have arrived yet, wait for the next arrival
    (ArrivedVessels = [] ->
        findall((TArr, V2), 
                (member(V2, Available), vessel(V2, TArr, _, _, _)),
                AllArrivals),
        sort(AllArrivals, [(_, NextV)|_]),
        vessel(NextV, _, _, TUnload, TLoad),
        PT is TUnload + TLoad,
        SelectedVessel = (PT, NextV)
    ;
        sort(ArrivedVessels, [SelectedVessel|_])
    ),
    
    SelectedVessel = (_, V),
    vessel(V, TArr, _, TUnload, TLoad),
    TStart is max(CurrentTime, TArr),
    TEnd is TStart + TUnload + TLoad - 1,
    
    select(V, Available, Remaining),
    NextTime is TEnd + 1,
    spt_dynamic_schedule(NextTime, Remaining, Rest).

% ----- CUSTOM: Weighted Combination (EDT + SPT) -----
heuristic_custom_weighted(SeqTriplets, SDelays, Time) :-
    get_time(Ti),
    findall((Score, V),
            (vessel(V, _, TDep, TUnload, TLoad),
             PT is TUnload + TLoad,
             Score is TDep * 0.7 + PT * 0.3),  % 70% weight on EDT, 30% on SPT
            LSV),
    sort(LSV, LSVSorted),
    extract_vessels(LSVSorted, SeqV),
    sequence_temporization(SeqV, SeqTriplets),
    sum_delays(SeqTriplets, SDelays),
    get_time(Tf),
    Time is Tf - Ti,
    nl,
    write('--- Custom: Weighted (70% EDT + 30% SPT) ---'), nl,
    write('Sequence: '), write(SeqTriplets), nl,
    format('Delay: ~w hours | Time: ~8f seconds~n', [SDelays, Time]),
    nl, !.

% Helper predicate
extract_vessels([], []).
extract_vessels([(_, V)|LAV], [V|LV]) :- extract_vessels(LAV, LV).

% ----- Compare all heuristics -----
compare_all_heuristics :-
    nl,
    write('+==============================================+'), nl,
    write('|     HEURISTICS COMPARISON STUDY              |'), nl,
    write('+==============================================+'), nl, nl,
    
    heuristic_eat(_, DelayEAT, TimeEAT),
    heuristic_edt(_, DelayEDT, TimeEDT),
    heuristic_spt(_, DelaySPT, TimeSPT),
    heuristic_mst(_, DelayMST, TimeMST),
    heuristic_spt_improved(_, DelaySPTI, TimeSPTI),
    heuristic_custom_weighted(_, DelayCustom, TimeCustom),
    
    nl,
    write('+==============================================+'), nl,
    write('|            SUMMARY RESULTS                   |'), nl,
    write('+==============================================+'), nl,
    format('| EAT:          ~w hours  (~8f s)     |~n', [DelayEAT, TimeEAT]),
    format('| EDT:          ~w hours  (~8f s)     |~n', [DelayEDT, TimeEDT]),
    format('| SPT:          ~w hours  (~8f s)     |~n', [DelaySPT, TimeSPT]),
    format('| MST:          ~w hours  (~8f s)     |~n', [DelayMST, TimeMST]),
    format('| SPT Improved: ~w hours  (~8f s)     |~n', [DelaySPTI, TimeSPTI]),
    format('| Custom:       ~w hours  (~8f s)     |~n', [DelayCustom, TimeCustom]),
    write('+==============================================+'), nl,
    nl,
    % Identify best heuristic
    min_list([DelayEAT, DelayEDT, DelaySPT, DelayMST, DelaySPTI, DelayCustom], MinDelay),
    write('*** BEST HEURISTIC ***'), nl,
    (DelayEAT =:= MinDelay -> write('Winner: EAT (Early Arrival Time)'), nl ; true),
    (DelayEDT =:= MinDelay -> write('Winner: EDT (Early Departure Time)'), nl ; true),
    (DelaySPT =:= MinDelay -> write('Winner: SPT (Shortest Processing Time)'), nl ; true),
    (DelayMST =:= MinDelay -> write('Winner: MST (Minimum Slack Time)'), nl ; true),
    (DelaySPTI =:= MinDelay -> write('Winner: SPT Improved (Dynamic)'), nl ; true),
    (DelayCustom =:= MinDelay -> write('Winner: Custom Weighted'), nl ; true),
    nl, !.

% ============================================================================
% UTILITY PREDICATES
% ============================================================================

max(X, Y, X) :- X >= Y, !.
max(_, Y, Y).

% Generate test datasets
generate_random_vessels(N) :-
    retractall(vessel(_, _, _, _, _)),
    generate_vessels_aux(N, 1).

generate_vessels_aux(0, _) :- !.
generate_vessels_aux(N, ID) :-
    random_between(0, 50, TArr),
    random_between(TArr + 20, TArr + 100, TDep),
    random_between(0, 15, TUnload),
    random_between(0, 15, TLoad),
    atom_concat('v', ID, VesselName),
    assertz(vessel(VesselName, TArr, TDep, TUnload, TLoad)),
    N1 is N - 1,
    ID1 is ID + 1,
    generate_vessels_aux(N1, ID1).
