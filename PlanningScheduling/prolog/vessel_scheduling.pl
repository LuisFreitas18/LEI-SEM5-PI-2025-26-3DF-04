% IARTI 2025/2026 - Vessel Scheduling System
% Group: 3DF-04
% Sprint B - Unloading/Loading Operations

:- dynamic shortest_delay/2.
:- dynamic worst_delay/2.
:- dynamic all_delays/1.
:- dynamic vessel/5.

% Suppress discontiguous warnings
:- discontiguous heuristic_eat/3.
:- discontiguous heuristic_edt/3.
:- discontiguous heuristic_spt/3.
:- discontiguous heuristic_mst/3.
:- discontiguous heuristic_spt_improved/3.
:- discontiguous heuristic_custom_weighted/3.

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

% Dataset 2 - Medium (10 vessels) 
vessel(vf, 40, 60, 8, 6).
vessel(vg, 52, 80, 9, 10).
vessel(vi, 61, 90, 13, 8).
vessel(vj, 74, 100, 7, 7).
vessel(vk, 81, 110, 6, 8).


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

% Version with dynamic vessel list (for API calls)
% obtain_seq_shortest_delay(+VesselsList, -Sequence, -MinimumDelay)
obtain_seq_shortest_delay(NaviosList, _Seq, _Delay) :-
    % Clean previous dynamic facts
    retractall(navio(_,_,_,_)),
    % Assert vessels from list
    assertz_navios(NaviosList),
    % Find optimal sequence
    findall(V, navio(V, _, _, _), LV),
    asserta(shortest_delay(_, 100000)),
    permutation(LV, SeqV),
    sequence_temporization_navios(SeqV, SeqTriplets),
    sum_delays_navios(SeqTriplets, S),
    compare_shortest_delay_navios(SeqTriplets, S),
    fail.

obtain_seq_shortest_delay(_, Seq, Delay) :-
    retract(shortest_delay(Seq, Delay)), !,
    retractall(shortest_delay(_, _)),
    retractall(navio(_,_,_,_)).

% Helper to assert navios from list
assertz_navios([]).
assertz_navios([navio(V,A,U,L)|Rest]) :-
    assertz(navio(V,A,U,L)),
    assertz_navios(Rest).

% Temporization for navios
sequence_temporization_navios(LV, SeqTriplets) :-
    sequence_temporization_navios1(0, LV, SeqTriplets).

sequence_temporization_navios1(EndPrevSeq, [V|LV], [(V, TInUnload, TEndLoad)|SeqTriplets]) :-
    navio(V, TIn, TUnload, TLoad),
    (TIn > EndPrevSeq, !, TInUnload is TIn ; TInUnload is EndPrevSeq + 1),
    TEndLoad is TInUnload + TUnload + TLoad - 1,
    sequence_temporization_navios1(TEndLoad, LV, SeqTriplets).

sequence_temporization_navios1(_, [], []).

% Sum delays for navios
sum_delays_navios([], 0).
sum_delays_navios([(V, _, TEndLoad)|LV], S) :-
    navio(V, TIn, TUnload, TLoad),
    TExpectedEnd is TIn + TUnload + TLoad - 1,
    TPossibleDep is TEndLoad + 1,
    (TPossibleDep > TExpectedEnd + 1, !, SV is TPossibleDep - (TExpectedEnd + 1) ; SV is 0),
    sum_delays_navios(LV, SLV),
    S is SV + SLV.

% Compare for navios
compare_shortest_delay_navios(SeqTriplets, S) :-
    shortest_delay(_, SLower),
    ((S < SLower, !,
      retract(shortest_delay(_, _)),
      asserta(shortest_delay(SeqTriplets, S)))
    ; true).

% Main predicate - finds optimal schedule (minimum delay) - ORIGINAL VERSION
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

% --- Heuristics with direct vessel list (no assert/retract) ---

% EAT: Early Arrival Time (works directly with list)
heuristic_eat_navios(NaviosList, Seq, Delay) :-
    findall((A, V), member(navio(V, A, _, _), NaviosList), LAV),
    sort(LAV, LAVSorted),
    findall(V, member((_, V), LAVSorted), Seq),
    calculate_delay_for_seq(NaviosList, Seq, Delay).

% EDT: Early Departure Time (works directly with list)
heuristic_edt_navios(NaviosList, Seq, Delay) :-
    findall((D, V), (member(navio(V, A, U, L), NaviosList), D is A + U + L), LDV),
    sort(LDV, LDVSorted),
    findall(V, member((_, V), LDVSorted), Seq),
    calculate_delay_for_seq(NaviosList, Seq, Delay).

% SPT: Shortest Processing Time (works directly with list)
heuristic_spt_navios(NaviosList, Seq, Delay) :-
    findall((T, V), (member(navio(V, _, U, L), NaviosList), T is U + L), LTV),
    sort(LTV, LTVSorted),
    findall(V, member((_, V), LTVSorted), Seq),
    calculate_delay_for_seq(NaviosList, Seq, Delay).

% MST: Most Slack Time (works directly with list)
heuristic_mst_navios(NaviosList, Seq, Delay) :-
    findall((Slack, V), (member(navio(V, A, U, L), NaviosList), Slack is -(A + U + L)), LSV),
    sort(LSV, LSVSorted),
    findall(V, member((_, V), LSVSorted), Seq),
    calculate_delay_for_seq(NaviosList, Seq, Delay).

% SPT Improved (works directly with list)
heuristic_spt_improved_navios(NaviosList, Seq, Delay) :-
    heuristic_spt_navios(NaviosList, Seq, Delay).

% Custom Weighted (works directly with list)
heuristic_custom_weighted_navios(NaviosList, Seq, Delay) :-
    findall((Score, V), (member(navio(V, A, U, L), NaviosList), Score is A * 0.5 + (U + L) * 0.3), LSV),
    sort(LSV, LSVSorted),
    findall(V, member((_, V), LSVSorted), Seq),
    calculate_delay_for_seq(NaviosList, Seq, Delay).

% Short Load Time (works directly with list)
heuristic_short_load_navios(NaviosList, Seq, Delay) :-
    findall((L, V), member(navio(V, _, _, L), NaviosList), LLV),
    sort(LLV, LLVSorted),
    findall(V, member((_, V), LLVSorted), Seq),
    calculate_delay_for_seq(NaviosList, Seq, Delay).

% Long Unload Time (works directly with list)
heuristic_long_unload_navios(NaviosList, Seq, Delay) :-
    findall((NegU, V), (member(navio(V, _, U, _), NaviosList), NegU is -U), LUV),
    sort(LUV, LUVSorted),
    findall(V, member((_, V), LUVSorted), Seq),
    calculate_delay_for_seq(NaviosList, Seq, Delay).

% --- Heuristics with dynamic vessel list (for API calls) ---

% EAT: Early Arrival Time
heuristic_eat(NaviosList, Seq, Delay) :-
    retractall(navio(_,_,_,_)),
    assertz_navios(NaviosList),
    findall((A, V), navio(V, A, _, _), LAV),
    sort(LAV, LAVSorted),
    findall(V, member((_, V), LAVSorted), Seq),
    retractall(navio(_,_,_,_)),
    calculate_delay_for_seq(NaviosList, Seq, Delay).

% EDT: Early Departure Time  
heuristic_edt(NaviosList, Seq, Delay) :-
    retractall(navio(_,_,_,_)),
    assertz_navios(NaviosList),
    findall((D, V), (navio(V, A, U, L), D is A + U + L), LDV),
    sort(LDV, LDVSorted),
    findall(V, member((_, V), LDVSorted), Seq),
    retractall(navio(_,_,_,_)),
    calculate_delay_for_seq(NaviosList, Seq, Delay).

% SPT: Shortest Processing Time
heuristic_spt(NaviosList, Seq, Delay) :-
    retractall(navio(_,_,_,_)),
    assertz_navios(NaviosList),
    findall((T, V), (navio(V, _, U, L), T is U + L), LTV),
    sort(LTV, LTVSorted),
    findall(V, member((_, V), LTVSorted), Seq),
    retractall(navio(_,_,_,_)),
    calculate_delay_for_seq(NaviosList, Seq, Delay).

% MST: Most Slack Time
heuristic_mst(NaviosList, Seq, Delay) :-
    retractall(navio(_,_,_,_)),
    assertz_navios(NaviosList),
    findall((Slack, V), (navio(V, A, U, L), Slack is -(A + U + L)), LSV),
    sort(LSV, LSVSorted),
    findall(V, member((_, V), LSVSorted), Seq),
    retractall(navio(_,_,_,_)),
    calculate_delay_for_seq(NaviosList, Seq, Delay).

% SPT Improved
heuristic_spt_improved(NaviosList, Seq, Delay) :-
    heuristic_spt(NaviosList, Seq, Delay).

% Custom Weighted
heuristic_custom_weighted(NaviosList, Seq, Delay) :-
    retractall(navio(_,_,_,_)),
    assertz_navios(NaviosList),
    findall((Score, V), (navio(V, A, U, L), Score is A * 0.5 + (U + L) * 0.3), LSV),
    sort(LSV, LSVSorted),
    findall(V, member((_, V), LSVSorted), Seq),
    retractall(navio(_,_,_,_)),
    calculate_delay_for_seq(NaviosList, Seq, Delay).

% Helper to calculate delay for a sequence
calculate_delay_for_seq(NaviosList, Seq, Delay) :-
    assertz_navios(NaviosList),
    sequence_temporization_navios(Seq, Triplets),
    sum_delays_navios(Triplets, Delay),
    retractall(navio(_,_,_,_)).

% ============================================================================
% API HELPERS - Return assignments with detailed timing information
% ============================================================================

% Convert triplets to assignments with vessel info from NaviosList
% triplets_to_assignments(+Triplets, +NaviosList, -Assignments)
triplets_to_assignments([], _, []).
triplets_to_assignments([(V, TStartUnload, TEndLoad)|RestTriplets], NaviosList, [assignment(V, TStartUnload, TEndLoad, Delay)|RestAss]) :-
    member(navio(V, Arrival, Unload, Load), NaviosList),
    % Calculate expected departure
    TDeparture is Arrival + Unload + Load,
    TPossibleDep is TEndLoad + 1,
    (TPossibleDep > TDeparture -> Delay is TPossibleDep - TDeparture ; Delay is 0),
    triplets_to_assignments(RestTriplets, NaviosList, RestAss).

% Convert triplets to assignments with crane information (for multi-crane)
triplets_to_assignments_with_cranes([], [], _, []).
triplets_to_assignments_with_cranes([(V, TStart, TEnd)|RestTriplets], [crane(V, CraneId, _, _)|RestAllocs], NaviosList, [assignment(V, TStart, TEnd, Delay, CraneId)|RestAss]) :-
    member(navio(V, Arrival, Unload, Load), NaviosList),
    % Calculate expected departure
    TDeparture is Arrival + Unload + Load,
    TPossibleDep is TEnd + 1,
    (TPossibleDep > TDeparture -> Delay is TPossibleDep - TDeparture ; Delay is 0),
    triplets_to_assignments_with_cranes(RestTriplets, RestAllocs, NaviosList, RestAss).

% Heuristic with assignments - EAT (Earliest Arrival Time)
heuristic_eat_with_assignments(NaviosList, Assignments, TotalDelay) :-
    heuristic_eat(NaviosList, Seq, TotalDelay),
    assertz_navios(NaviosList),
    sequence_temporization_navios(Seq, Triplets),
    retractall(navio(_,_,_,_)),
    triplets_to_assignments(Triplets, NaviosList, Assignments).

% Heuristic with assignments - EDT (Earliest Due Time / Earliest Departure Time)
heuristic_edt_with_assignments(NaviosList, Assignments, TotalDelay) :-
    heuristic_edt(NaviosList, Seq, TotalDelay),
    assertz_navios(NaviosList),
    sequence_temporization_navios(Seq, Triplets),
    retractall(navio(_,_,_,_)),
    triplets_to_assignments(Triplets, NaviosList, Assignments).

% Heuristic with assignments - SPT (Shortest Processing Time)
heuristic_spt_with_assignments(NaviosList, Assignments, TotalDelay) :-
    heuristic_spt(NaviosList, Seq, TotalDelay),
    assertz_navios(NaviosList),
    sequence_temporization_navios(Seq, Triplets),
    retractall(navio(_,_,_,_)),
    triplets_to_assignments(Triplets, NaviosList, Assignments).

% Heuristic with assignments - LPT (Longest Processing Time)
heuristic_lpt_with_assignments(NaviosList, Assignments, TotalDelay) :-
    heuristic_spt(NaviosList, SeqSPT, _),
    reverse(SeqSPT, Seq),
    calculate_delay_for_seq(NaviosList, Seq, TotalDelay),
    assertz_navios(NaviosList),
    sequence_temporization_navios(Seq, Triplets),
    retractall(navio(_,_,_,_)),
    triplets_to_assignments(Triplets, NaviosList, Assignments).

% Heuristic with assignments - FCF (First Come First / Same as EAT)
heuristic_fcf_with_assignments(NaviosList, Assignments, TotalDelay) :-
    heuristic_eat_with_assignments(NaviosList, Assignments, TotalDelay).

% Heuristic with assignments - EDD (Earliest Due Date / Same as EDT)
heuristic_edd_with_assignments(NaviosList, Assignments, TotalDelay) :-
    heuristic_edt_with_assignments(NaviosList, Assignments, TotalDelay).

% Heuristic with assignments - Min Slack (Minimum Slack Time / Same as MST)
heuristic_minslack_with_assignments(NaviosList, Assignments, TotalDelay) :-
    heuristic_mst(NaviosList, Seq, TotalDelay),
    assertz_navios(NaviosList),
    sequence_temporization_navios(Seq, Triplets),
    retractall(navio(_,_,_,_)),
    triplets_to_assignments(Triplets, NaviosList, Assignments).

% SPT Improved with assignments (calls base heuristic_spt_improved or falls back to SPT)
heuristic_spt_improved_with_assignments(NaviosList, Assignments, TotalDelay) :-
    heuristic_spt_improved(NaviosList, Seq, TotalDelay),
    assertz_navios(NaviosList),
    sequence_temporization_navios(Seq, Triplets),
    retractall(navio(_,_,_,_)),
    triplets_to_assignments(Triplets, NaviosList, Assignments).

% Custom Weighted with assignments (calls base heuristic_custom_weighted)
heuristic_custom_weighted_with_assignments(NaviosList, Assignments, TotalDelay) :-
    heuristic_custom_weighted(NaviosList, Seq, TotalDelay),
    assertz_navios(NaviosList),
    sequence_temporization_navios(Seq, Triplets),
    retractall(navio(_,_,_,_)),
    triplets_to_assignments(Triplets, NaviosList, Assignments).

% Heuristic with assignments (defaults to single-crane)
heuristic_with_assignments_navios(HeuristicName, NaviosList, Assignments, TotalDelay) :-
    heuristic_with_assignments_navios(HeuristicName, NaviosList, false, Assignments, TotalDelay).

% Heuristic with assignments (multi-crane support)
heuristic_with_assignments_navios(HeuristicName, NaviosList, MultiCrane, Assignments, TotalDelay) :-
    % Select heuristic to get sequence (but NOT final delay yet)
    (   HeuristicName = 'eat'
    ->  heuristic_eat_navios(NaviosList, Seq, _)
    ;   HeuristicName = 'edt'
    ->  heuristic_edt_navios(NaviosList, Seq, _)
    ;   HeuristicName = 'spt'
    ->  heuristic_spt_navios(NaviosList, Seq, _)
    ;   HeuristicName = 'mst'
    ->  heuristic_mst_navios(NaviosList, Seq, _)
    ;   HeuristicName = 'short_load'
    ->  heuristic_short_load_navios(NaviosList, Seq, _)
    ;   HeuristicName = 'long_unload'
    ->  heuristic_long_unload_navios(NaviosList, Seq, _)
    ;   HeuristicName = 'spt_improved'
    ->  heuristic_spt_improved_navios(NaviosList, Seq, _)
    ;   HeuristicName = 'custom'
    ->  heuristic_custom_weighted_navios(NaviosList, Seq, _)
    ;   % Default to custom weighted
        heuristic_custom_weighted_navios(NaviosList, Seq, _)
    ),
    
    % Calculate schedule based on crane mode
    (   MultiCrane = true
    ->  % Multi-crane mode (use _list version)
        multicrane_temporization_list(Seq, NaviosList, Triplets, CraneAllocs),
        multicrane_delays_list(Triplets, NaviosList, TotalDelay),
        triplets_to_assignments_with_cranes(Triplets, CraneAllocs, NaviosList, Assignments)
    ;   % Single-crane mode
        assertz_navios(NaviosList),
        sequence_temporization_navios(Seq, Triplets),
        sum_delays_navios(Triplets, TotalDelay),
        retractall(navio(_,_,_,_)),
        triplets_to_assignments(Triplets, NaviosList, Assignments)
    ).

% Optimal with assignments
optimal_with_assignments(NaviosList, Assignments, TotalDelay) :-
    optimal_with_assignments(NaviosList, false, Assignments, TotalDelay).

% Optimal with assignments (multi-crane support)
optimal_with_assignments(NaviosList, MultiCrane, Assignments, TotalDelay) :-
    (   MultiCrane = true
    ->  % Multi-crane mode
        obtain_seq_shortest_delay_multicrane(NaviosList, Triplets, TotalDelay)
    ;   % Single-crane mode
        obtain_seq_shortest_delay(NaviosList, Triplets, TotalDelay)
    ),
    triplets_to_assignments(Triplets, NaviosList, Assignments).

% ============================================================================
% ORIGINAL HEURISTICS (use vessel/5 facts)
% ============================================================================

% ----- EAT: Early Arrival Time -----
heuristic_eat_vessels(SeqTriplets, SDelays, Time) :-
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
heuristic_edt_vessels(SeqTriplets, SDelays, Time) :-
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
heuristic_spt_vessels(SeqTriplets, SDelays, Time) :-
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
heuristic_mst_vessels(SeqTriplets, SDelays, Time) :-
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
heuristic_spt_improved_vessels(SeqTriplets, SDelays, Time) :-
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
heuristic_custom_weighted_vessels(SeqTriplets, SDelays, Time) :-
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
    
    heuristic_eat_vessels(_, DelayEAT, TimeEAT),
    heuristic_edt_vessels(_, DelayEDT, TimeEDT),
    heuristic_spt_vessels(_, DelaySPT, TimeSPT),
    heuristic_mst_vessels(_, DelayMST, TimeMST),
    heuristic_spt_improved_vessels(_, DelaySPTI, TimeSPTI),
    heuristic_custom_weighted_vessels(_, DelayCustom, TimeCustom),
    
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

% ============================================================================
% US 3.4.5 - MULTI-CRANE SCHEDULING
% ============================================================================

% ============================================================================
% US 3.4.5 - MULTI-CRANE SCHEDULING (Parallel Processing)
% ============================================================================
% Implements parallel crane scheduling algorithm in Prolog
% Allows 2 cranes to process vessels simultaneously
% ============================================================================

% Single-crane temporization (sequential - existing logic)
% Already implemented as sequence_temporization/2

% Multi-crane temporization WITH NaviosList (works directly with list)
% multicrane_temporization_list(+Sequence, +NaviosList, -TripletsList, -CraneAllocations)
multicrane_temporization_list(Sequence, NaviosList, Triplets, CraneAllocs) :-
    multicrane_temporization_list_aux(Sequence, NaviosList, 0, 0, [], Triplets, [], CraneAllocs).

% Base case: no more vessels
multicrane_temporization_list_aux([], _, _, _, TripletsAcc, Triplets, AllocsAcc, Allocs) :-
    reverse(TripletsAcc, Triplets),
    reverse(AllocsAcc, Allocs).

% Process next vessel
multicrane_temporization_list_aux([V|Rest], NaviosList, Crane1End, Crane2End, TripletsAcc, Triplets, AllocsAcc, Allocs) :-
    % Find vessel data in NaviosList (navio/4 format)
    member(navio(V, TArrival, TUnload, TLoad), NaviosList),
    
    % Calculate when this vessel can start on each crane
    % Crane can start immediately after arrival OR after crane is free (whichever is later)
    (Crane1End = 0 -> Crane1AvailableAt = 0 ; Crane1AvailableAt is Crane1End + 1),
    (Crane2End = 0 -> Crane2AvailableAt = 0 ; Crane2AvailableAt is Crane2End + 1),
    Crane1Start is max(TArrival, Crane1AvailableAt),
    Crane2Start is max(TArrival, Crane2AvailableAt),
    
    % Choose crane that allows earliest start
    (Crane1Start =< Crane2Start ->
        UseCrane = 1,
        TStart = Crane1Start
    ;
        UseCrane = 2,
        TStart = Crane2Start
    ),
    
    % Calculate end time
    TEnd is TStart + TUnload + TLoad - 1,
    
    % Update crane availability
    (UseCrane = 1 ->
        NewCrane1End = TEnd,
        NewCrane2End = Crane2End
    ;
        NewCrane1End = Crane1End,
        NewCrane2End = TEnd
    ),
    
    % Add triplet and allocation
    NewTripletsAcc = [(V, TStart, TEnd)|TripletsAcc],
    NewAllocsAcc = [crane(V, UseCrane, TStart, TEnd)|AllocsAcc],
    
    % Process remaining vessels
    multicrane_temporization_list_aux(Rest, NaviosList, NewCrane1End, NewCrane2End, NewTripletsAcc, Triplets, NewAllocsAcc, Allocs).

% Multi-crane temporization (parallel with 2 cranes)
% Assigns vessels to earliest available crane
% Uses vessel/5 facts from database
% multicrane_temporization(+VesselsList, -TripletsList, -CraneAllocations)
multicrane_temporization(Vessels, Triplets, CraneAllocs) :-
    multicrane_temporization_aux(Vessels, 0, 0, [], Triplets, [], CraneAllocs).

% Base case: no more vessels
multicrane_temporization_aux([], _, _, TripletsAcc, Triplets, AllocsAcc, Allocs) :-
    reverse(TripletsAcc, Triplets),
    reverse(AllocsAcc, Allocs).

% Process next vessel (uses vessel/5 facts)
multicrane_temporization_aux([V|Rest], Crane1End, Crane2End, TripletsAcc, Triplets, AllocsAcc, Allocs) :-
    vessel(V, TArrival, _, TUnload, TLoad),
    
    % Calculate when this vessel can start on each crane
    % Crane can start immediately after arrival OR after crane is free (whichever is later)
    (Crane1End = 0 -> Crane1AvailableAt = 0 ; Crane1AvailableAt is Crane1End + 1),
    (Crane2End = 0 -> Crane2AvailableAt = 0 ; Crane2AvailableAt is Crane2End + 1),
    Crane1Start is max(TArrival, Crane1AvailableAt),
    Crane2Start is max(TArrival, Crane2AvailableAt),
    
    % Choose crane that allows earliest start
    (Crane1Start =< Crane2Start ->
        UseCrane = 1,
        TStart = Crane1Start
    ;
        UseCrane = 2,
        TStart = Crane2Start
    ),
    
    % Calculate end time
    TEnd is TStart + TUnload + TLoad - 1,
    
    % Update crane availability
    (UseCrane = 1 ->
        NewCrane1End = TEnd,
        NewCrane2End = Crane2End
    ;
        NewCrane1End = Crane1End,
        NewCrane2End = TEnd
    ),
    
    % Add triplet and allocation
    NewTripletsAcc = [(V, TStart, TEnd)|TripletsAcc],
    NewAllocsAcc = [crane(V, UseCrane, TStart, TEnd)|AllocsAcc],
    
    % Process remaining vessels
    multicrane_temporization_aux(Rest, NewCrane1End, NewCrane2End, NewTripletsAcc, Triplets, NewAllocsAcc, Allocs).

% Calculate delays for multi-crane schedule WITH NaviosList (works directly with list)
multicrane_delays_list([], _, 0).
multicrane_delays_list([(V, _, TEnd)|Rest], NaviosList, TotalDelay) :-
    % Find vessel data in NaviosList (navio/4 format)
    member(navio(V, TArrival, TUnload, TLoad), NaviosList),
    % Calculate expected departure time
    TDep is TArrival + TUnload + TLoad,
    TActualDep is TEnd + 1,
    (TActualDep > TDep ->
        Delay is TActualDep - TDep
    ;
        Delay = 0
    ),
    multicrane_delays_list(Rest, NaviosList, RestDelay),
    TotalDelay is Delay + RestDelay.

% Calculate delays for multi-crane schedule (uses vessel/5 facts)
multicrane_delays([], 0).
multicrane_delays([(V, _, TEnd)|Rest], TotalDelay) :-
    vessel(V, _, TDep, _, _),
    TActualDep is TEnd + 1,
    (TActualDep > TDep ->
        Delay is TActualDep - TDep
    ;
        Delay = 0
    ),
    multicrane_delays(Rest, RestDelay),
    TotalDelay is Delay + RestDelay.

% Main multi-crane scheduling predicate (uses existing dataset)
% schedule_multicrane(-SingleDelay, -MultiDelay, -MultiSchedule, -CraneAllocs)
% Uses vessel/5 facts from knowledge base
schedule_multicrane(SingleDelay, MultiDelay, MultiSchedule, CraneAllocs) :-
    % Use existing vessel dataset
    findall(V, vessel(V, _, _, _, _), VesselsList),
    
    % Step 1: Single-crane (sequential) using EAT
    sequence_temporization(VesselsList, SingleSchedule),
    sum_delays(SingleSchedule, SingleDelay),
    
    % Step 2: Check if multi-crane needed
    (SingleDelay > 0 ->
        % Multi-crane (parallel) - sort by arrival time
        sort_vessels_by_arrival(VesselsList, SortedVessels),
        multicrane_temporization(SortedVessels, MultiSchedule, CraneAllocs),
        multicrane_delays(MultiSchedule, MultiDelay)
    ;
        % No delays - multi-crane not needed
        MultiDelay = 0,
        MultiSchedule = [],
        CraneAllocs = []
    ).

% schedule_multicrane_with_vessels(+VesselsData, -SingleDelay, -MultiDelay, -MultiSchedule, -CraneAllocs)
% Accepts vessels as list of tuples: [(VId, TArrival, TDeparture, TUnload, TLoad), ...]
schedule_multicrane_with_vessels(NaviosList, SingleDelay, MultiDelay, MultiSchedule, CraneAllocs) :-
    % Step 1: Single-crane (sequential) using EAT - uses heuristic_eat
    heuristic_eat(NaviosList, _, SingleDelay),
    
    % Step 2: Check if multi-crane needed
    (SingleDelay > 0 ->
        % Multi-crane (parallel) - temporarily assert vessels for multicrane_temporization
        assertz_navios(NaviosList),
        
        % Extract vessel IDs and sort by arrival time
        findall(V, member(navio(V, _, _, _), NaviosList), VesselsList),
        sort_vessels_by_arrival(VesselsList, SortedVessels),
        
        % Run multi-crane temporization
        multicrane_temporization(SortedVessels, MultiSchedule, CraneAllocs),
        multicrane_delays(MultiSchedule, MultiDelay),
        
        % Clean up temporary assertions
        retractall(navio(_, _, _, _))
    ;
        % No delays - multi-crane not needed
        MultiDelay = 0,
        MultiSchedule = [],
        CraneAllocs = []
    ).

% Sort vessels by arrival time (for EAT heuristic)
sort_vessels_by_arrival(Vessels, Sorted) :-
    findall(TArrival-V, (member(V, Vessels), vessel(V, TArrival, _, _, _)), Pairs),
    keysort(Pairs, SortedPairs),
    extract_vessel_ids(SortedPairs, Sorted).

extract_vessel_ids([], []).
extract_vessel_ids([_-V|Rest], [V|Sorted]) :-
    extract_vessel_ids(Rest, Sorted).

% Test multi-crane scheduling with actual vessels
test_multicrane :-
    nl,
    write('=== US 3.4.5: Multi-Crane Scheduling Test ==='), nl, nl,
    
    % Use existing dataset (5 vessels)
    findall(V, vessel(V, _, _, _, _), VesselsList),
    length(VesselsList, Count),
    (Count >= 5 ->
        TestVessels = [va, vb, vc, vd, ve]
    ;
        TestVessels = VesselsList
    ),
    
    write('Testing with vessels: '), write(TestVessels), nl, nl,
    
    % Run multi-crane scheduling
    schedule_multicrane(SingleDelay, MultiDelay, MultiSchedule, CraneAllocs),
    
    % Display results
    format('Single-Crane Delay: ~w hours~n', [SingleDelay]),
    format('Multi-Crane Delay: ~w hours~n', [MultiDelay]),
    DelayReduction is SingleDelay - MultiDelay,
    format('Delay Reduction: ~w hours~n', [DelayReduction]),
    
    (SingleDelay > 0 ->
        EfficiencyGain is (DelayReduction / SingleDelay) * 100,
        format('Efficiency Gain: ~2f%~n', [EfficiencyGain])
    ;
        write('Efficiency Gain: N/A (no delays)~n')
    ),
    
    nl,
    write('Multi-Crane Schedule:'), nl,
    print_multicrane_schedule(MultiSchedule, CraneAllocs),
    nl,
    write('✅ Multi-crane scheduling complete!'), nl, nl.

% Print multi-crane schedule with crane assignments
print_multicrane_schedule([], []).
print_multicrane_schedule([(V, TStart, TEnd)|Rest], [crane(V, CraneNum, _, _)|RestAllocs]) :-
    vessel(V, _, TDep, _, _),
    TActualDep is TEnd + 1,
    (TActualDep > TDep ->
        Delay is TActualDep - TDep
    ;
        Delay = 0
    ),
    format('  ~w: Crane ~w, Start=~w, End=~w, Delay=~w~n', [V, CraneNum, TStart, TEnd, Delay]),
    print_multicrane_schedule(Rest, RestAllocs).

% ============================================================================
% OPTIMAL ALGORITHM WITH MULTI-CRANE SUPPORT (US 4.3.1)
% ============================================================================

% Find optimal sequence with multi-crane (minimum delay)
% obtain_seq_shortest_delay_multicrane(+NaviosList, -BestTriplets, -BestDelay)
obtain_seq_shortest_delay_multicrane(NaviosList, BestTriplets, BestDelay) :-
    % Get vessel IDs (navio/4 format)
    findall(V, member(navio(V,_,_,_), NaviosList), LV),
    
    % Try all permutations and find best (use _list version)
    findall(
        (Delay, Seq, Triplets),
        (
            permutation(LV, Seq),
            multicrane_temporization_list(Seq, NaviosList, Triplets, _),
            multicrane_delays_list(Triplets, NaviosList, Delay)
        ),
        AllResults
    ),
    
    % Find minimum delay
    sort(AllResults, [(BestDelay, _BestSeq, BestTriplets)|_]).
