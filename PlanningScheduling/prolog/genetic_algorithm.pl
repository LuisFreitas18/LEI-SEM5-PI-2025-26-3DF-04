% ============================================================================
% US 4.3.1 - GENETIC ALGORITHM FOR VESSEL SCHEDULING
% IARTI Sprint C - 2025/2026
% Group: 3DF-04
%
% Genetic Algorithm implementation for optimized daily operation plans
% Goals: Minimize total vessel delays while respecting operational constraints
% ============================================================================

:- dynamic best_individual/2.
:- dynamic generation_count/1.
:- dynamic start_time_ga/1.
:- dynamic use_multicrane/1.

% ============================================================================
% MAIN GENETIC ALGORITHM ENTRY POINT
% ============================================================================

% genetic_algorithm(+NaviosList, +Parameters, -BestSeq, -BestDelay, -ComputationTime)
% Parameters: [PopSize, NumGenerations, MutationRate, MaxTimeSeconds]
% Defaults to single-crane mode
genetic_algorithm(NaviosList, Parameters, BestSeq, BestDelay, ComputationTime) :-
    genetic_algorithm(NaviosList, Parameters, false, BestSeq, BestDelay, ComputationTime).

% genetic_algorithm(+NaviosList, +Parameters, +MultiCrane, -BestSeq, -BestDelay, -ComputationTime)
% Parameters: [PopSize, NumGenerations, MutationRate, MaxTimeSeconds]
% MultiCrane: true for multi-crane, false for single-crane
genetic_algorithm(NaviosList, Parameters, MultiCrane, BestSeq, BestDelay, ComputationTime) :-
    % Extract parameters
    Parameters = [PopSize, NumGenerations, MutationRate, MaxTimeSeconds],
    
    % Initialize
    get_time(StartTime),
    retractall(best_individual(_, _)),
    retractall(generation_count(_)),
    retractall(start_time_ga(_)),
    retractall(use_multicrane(_)),
    asserta(start_time_ga(StartTime)),
    asserta(generation_count(0)),
    asserta(use_multicrane(MultiCrane)),
    
    % Setup vessel database
    retractall(navio(_,_,_,_)),
    
    % Validate NaviosList is not empty
    (   NaviosList = []
    ->  throw(error(empty_navios_list, 'NaviosList is empty in genetic_algorithm'))
    ;   true
    ),
    
    assertz_navios(NaviosList),
    
    % Get vessel list and verify it was added
    findall(V, navio(V, _, _, _), VesselList),
    (   VesselList = []
    ->  throw(error(assertz_failed, 'assertz_navios failed to add vessels to database'))
    ;   true
    ),
    
    % Initialize best_individual with first valid permutation
    random_permutation(VesselList, InitialSeq),
    (   MultiCrane = true
    ->  % Multi-crane mode (use _list version that works with NaviosList)
        multicrane_temporization_list(InitialSeq, NaviosList, InitialTriplets, _InitialCraneAllocs),
        multicrane_delays_list(InitialTriplets, NaviosList, InitialDelay)
    ;   % Single-crane mode
        sequence_temporization_navios(InitialSeq, InitialTriplets),
        sum_delays_navios(InitialTriplets, InitialDelay)
    ),
    asserta(best_individual(InitialSeq, InitialDelay)),
    
    % Debug output commented for HTTP server compatibility
    % write('=== GENETIC ALGORITHM STARTED ==='), nl,
    % write('Vessels: '), write(NumVessels), nl,
    % write('Population Size: '), write(PopSize), nl,
    % write('Generations: '), write(NumGenerations), nl,
    % write('Mutation Rate: '), write(MutationRate), nl,
    % write('Max Time: '), write(MaxTimeSeconds), write('s'), nl,
    % write('=================================='), nl,
    
    % Generate initial population
    generate_initial_population(VesselList, PopSize, Population),
    
    % Evolve
    evolve(Population, NaviosList, NumGenerations, MutationRate, MaxTimeSeconds, PopSize),
    
    % Get best result
    retract(best_individual(BestSeq, BestDelay)),
    get_time(EndTime),
    ComputationTime is EndTime - StartTime,
    
    % Cleanup (KEEP navio/4 facts for conversion in handler)
    retractall(generation_count(_)),
    retractall(start_time_ga(_)),
    % DON'T remove navio/4 here - handler needs them!
    
    % Debug output commented for HTTP server compatibility
    % write('=== GENETIC ALGORITHM COMPLETED ==='), nl,
    % write('Best Sequence: '), write(BestSeq), nl,
    % write('Best Delay: '), write(BestDelay), write(' hours'), nl,
    % write('Computation Time: '), format('~3f', [ComputationTime]), write(' seconds'), nl,
    % write('==================================='), nl,
    !.

% ============================================================================
% INITIAL POPULATION GENERATION
% ============================================================================

% Generate initial population with random permutations
generate_initial_population(_, 0, []) :- !.
generate_initial_population(VesselList, Count, [Individual|Rest]) :-
    Count > 0,
    random_permutation(VesselList, Individual),
    Count1 is Count - 1,
    generate_initial_population(VesselList, Count1, Rest).

% ============================================================================
% EVOLUTION LOOP
% ============================================================================

% Main evolution loop
evolve(_, _, 0, _, _, _) :- 
    % write('[GA] Maximum generations reached'), nl,
    !.

evolve(Population, NaviosList, RemainingGens, MutationRate, MaxTime, PopSize) :-
    % Check time limit
    start_time_ga(StartTime),
    get_time(CurrentTime),
    Elapsed is CurrentTime - StartTime,
    (Elapsed >= MaxTime ->
        % write('[GA] Time limit reached'), nl,
        !
    ;
        % Continue evolution
        generation_count(GenNum),
        GenNum1 is GenNum + 1,
        retract(generation_count(_)),
        asserta(generation_count(GenNum1)),
        
        % Evaluate fitness for entire population
        evaluate_population(Population, NaviosList, FitnessPopulation),
        
        % Update best individual
        update_best_individual(FitnessPopulation),
        
        % Print progress every 10 generations (commented for HTTP compatibility)
        % (GenNum1 mod 10 =:= 0 ->
        %     best_individual(_, BestDelay),
        %     write('[GA] Generation '), write(GenNum1),
        %     write(' - Best Delay: '), write(BestDelay), nl
        % ; true),
        
        % Create new generation
        create_new_generation(FitnessPopulation, MutationRate, PopSize, NewPopulation),
        
        % Continue
        RemainingGens1 is RemainingGens - 1,
        evolve(NewPopulation, NaviosList, RemainingGens1, MutationRate, MaxTime, PopSize)
    ).

% ============================================================================
% FITNESS EVALUATION
% ============================================================================

% Evaluate entire population
evaluate_population([], _, []).
evaluate_population([Individual|Rest], NaviosList, [(Individual, Fitness)|RestFitness]) :-
    calculate_fitness(Individual, NaviosList, Fitness),
    evaluate_population(Rest, NaviosList, RestFitness).

% Calculate fitness (total delay) for an individual
% NOTE: Assumes navio/4 facts are already in database (set up by genetic_algorithm/5)
% CRITICAL: Only valid if sequence contains ALL vessels
calculate_fitness(Individual, NaviosList, Fitness) :-
    % Validate sequence has all vessels
    length(Individual, IndLen),
    length(NaviosList, NavLen),
    (   IndLen =:= NavLen
    ->  % Valid sequence - calculate actual delay
        use_multicrane(MultiCrane),
        (   MultiCrane = true
        ->  % Multi-crane mode (use _list version)
            multicrane_temporization_list(Individual, NaviosList, Triplets, _CraneAllocs),
            multicrane_delays_list(Triplets, NaviosList, Fitness)
        ;   % Single-crane mode
            sequence_temporization_navios(Individual, Triplets),
            sum_delays_navios(Triplets, Fitness)
        )
    ;   % Invalid sequence - penalize heavily
        Fitness is 999999
    ).

% Update global best individual
update_best_individual([]).
update_best_individual([(Individual, Fitness)|Rest]) :-
    best_individual(_, CurrentBest),
    (Fitness < CurrentBest ->
        retract(best_individual(_, _)),
        asserta(best_individual(Individual, Fitness))
    ; true),
    update_best_individual(Rest).

% ============================================================================
% SELECTION (Tournament Selection)
% ============================================================================

% Select parents using tournament selection
select_parent(FitnessPopulation, Parent) :-
    length(FitnessPopulation, PopSize),
    TournamentSize is max(2, PopSize // 10), % 10% of population, min 2
    select_tournament_candidates(FitnessPopulation, TournamentSize, Candidates),
    select_best_from_tournament(Candidates, Parent).

% Select random candidates for tournament
select_tournament_candidates(_, 0, []) :- !.
select_tournament_candidates(FitnessPopulation, Count, [Candidate|Rest]) :-
    Count > 0,
    length(FitnessPopulation, PopSize),
    random(0, PopSize, Index),
    nth0(Index, FitnessPopulation, Candidate),
    Count1 is Count - 1,
    select_tournament_candidates(FitnessPopulation, Count1, Rest).

% Select best from tournament
select_best_from_tournament([(Ind, _)], Ind) :- !.
select_best_from_tournament([(Ind1, Fit1)|Rest], BestInd) :-
    select_best_from_tournament(Rest, TempBest),
    (member((_, Fit), [TempBest]), Fit < Fit1 ->
        TempBest = (BestInd, _)
    ;
        BestInd = Ind1
    ).
select_best_from_tournament([(Ind1, Fit1), (Ind2, Fit2)|Rest], BestInd) :-
    (Fit1 < Fit2 ->
        select_best_from_tournament([(Ind1, Fit1)|Rest], BestInd)
    ;
        select_best_from_tournament([(Ind2, Fit2)|Rest], BestInd)
    ).

% ============================================================================
% CROSSOVER (Order Crossover - OX)
% ============================================================================

% Order Crossover (OX) - preserves relative order
crossover(Parent1, Parent2, Child1, Child2) :-
    length(Parent1, Len),
    Len > 1,
    % Select two crossover points
    random(0, Len, Point1),
    random(0, Len, Point2Temp),
    (Point1 =:= Point2Temp ->
        Point2 is (Point2Temp + 1) mod Len
    ;
        Point2 = Point2Temp
    ),
    % Ensure Point1 < Point2
    (Point1 < Point2 ->
        Start = Point1, End = Point2
    ;
        Start = Point2, End = Point1
    ),
    % Perform OX crossover
    order_crossover(Parent1, Parent2, Start, End, Child1),
    order_crossover(Parent2, Parent1, Start, End, Child2).

% OX crossover implementation
order_crossover(Parent1, Parent2, Start, End, Child) :-
    % Copy segment from Parent1
    copy_segment(Parent1, Start, End, Segment),
    % Get remaining elements from Parent2 in order
    get_remaining_elements(Parent2, Segment, Remaining),
    % Build child: [Prefix] + [Segment] + [Suffix]
    length(Parent1, Len),
    PrefixLen is Start,
    SegmentLen is End - Start,
    _ is Len - End,  % SuffixLen not used
    split_list(Remaining, PrefixLen, Prefix, Rest),
    split_list(Rest, SegmentLen, _, Suffix),
    append(Prefix, Segment, Temp),
    append(Temp, Suffix, Child).

% Copy segment from list
copy_segment(List, Start, End, Segment) :-
    copy_segment_helper(List, 0, Start, End, Segment).

copy_segment_helper([], _, _, _, []).
copy_segment_helper([H|T], Index, Start, End, Segment) :-
    Index1 is Index + 1,
    (Index >= Start, Index < End ->
        Segment = [H|RestSegment],
        copy_segment_helper(T, Index1, Start, End, RestSegment)
    ;
        copy_segment_helper(T, Index1, Start, End, Segment)
    ).

% Get remaining elements not in segment, preserving order
get_remaining_elements([], _, []).
get_remaining_elements([H|T], Segment, Remaining) :-
    (member(H, Segment) ->
        get_remaining_elements(T, Segment, Remaining)
    ;
        get_remaining_elements(T, Segment, RestRemaining),
        Remaining = [H|RestRemaining]
    ).

% Split list at position
split_list(List, 0, [], List) :- !.
split_list([H|T], N, [H|Prefix], Suffix) :-
    N > 0,
    N1 is N - 1,
    split_list(T, N1, Prefix, Suffix).
split_list([], _, [], []).

% ============================================================================
% MUTATION (Swap Mutation)
% ============================================================================

% Apply mutation to individual based on mutation rate
mutate(Individual, MutationRate, Mutated) :-
    random(R),
    (R < MutationRate ->
        swap_mutation(Individual, Mutated)
    ;
        Mutated = Individual
    ).

% Swap two random positions
swap_mutation(Individual, Mutated) :-
    length(Individual, Len),
    Len > 1,
    random(0, Len, Pos1),
    random(0, Len, Pos2),
    (Pos1 =:= Pos2 ->
        Mutated = Individual
    ;
        swap_elements(Individual, Pos1, Pos2, Mutated)
    ).

% Swap elements at two positions
swap_elements(List, Pos1, Pos2, Result) :-
    nth0(Pos1, List, Elem1),
    nth0(Pos2, List, Elem2),
    replace_nth0(List, Pos1, Elem2, Temp),
    replace_nth0(Temp, Pos2, Elem1, Result).

% Replace element at position
replace_nth0(List, Index, NewElem, Result) :-
    replace_nth0_helper(List, 0, Index, NewElem, Result).

replace_nth0_helper([], _, _, _, []).
replace_nth0_helper([_|T], Index, Index, NewElem, [NewElem|T]) :- !.
replace_nth0_helper([H|T], CurrentIndex, Index, NewElem, [H|Rest]) :-
    CurrentIndex1 is CurrentIndex + 1,
    replace_nth0_helper(T, CurrentIndex1, Index, NewElem, Rest).

% ============================================================================
% NEW GENERATION CREATION
% ============================================================================

% Create new generation using elitism + crossover + mutation
create_new_generation(FitnessPopulation, MutationRate, PopSize, NewPopulation) :-
    % Elitism: Keep top 10%
    EliteSize is max(1, PopSize // 10),
    sort_by_fitness(FitnessPopulation, SortedPop),
    take_n(SortedPop, EliteSize, ElitePairs),
    extract_individuals(ElitePairs, EliteIndividuals),
    
    % Generate rest through crossover and mutation
    OffspringSize is PopSize - EliteSize,
    generate_offspring(FitnessPopulation, MutationRate, OffspringSize, Offspring),
    
    % Combine elite + offspring
    append(EliteIndividuals, Offspring, NewPopulation).

% Sort population by fitness (ascending - lower is better)
sort_by_fitness(FitnessPopulation, Sorted) :-
    sort(2, @=<, FitnessPopulation, Sorted).

% Take first N elements
take_n(_, 0, []) :- !.
take_n([], _, []) :- !.
take_n([H|T], N, [H|Rest]) :-
    N > 0,
    N1 is N - 1,
    take_n(T, N1, Rest).

% Extract individuals from (Individual, Fitness) pairs
extract_individuals([], []).
extract_individuals([(Ind, _)|Rest], [Ind|RestInds]) :-
    extract_individuals(Rest, RestInds).

% Generate offspring
generate_offspring(_, _, 0, []) :- !.
generate_offspring(FitnessPopulation, MutationRate, Count, [Child1Mut, Child2Mut|Rest]) :-
    Count > 1,
    % Select parents
    select_parent(FitnessPopulation, Parent1),
    select_parent(FitnessPopulation, Parent2),
    % Crossover
    crossover(Parent1, Parent2, Child1, Child2),
    % Mutation
    mutate(Child1, MutationRate, Child1Mut),
    mutate(Child2, MutationRate, Child2Mut),
    % Continue
    Count2 is Count - 2,
    generate_offspring(FitnessPopulation, MutationRate, Count2, Rest).

generate_offspring(FitnessPopulation, MutationRate, 1, [ChildMut]) :-
    % Odd number - generate one more
    select_parent(FitnessPopulation, Parent1),
    select_parent(FitnessPopulation, Parent2),
    crossover(Parent1, Parent2, Child, _),
    mutate(Child, MutationRate, ChildMut).

% ============================================================================
% HELPER PREDICATES
% ============================================================================

% Random permutation (shuffle)
random_permutation([], []).
random_permutation(List, [Elem|Rest]) :-
    length(List, Len),
    Len > 0,
    random(0, Len, Index),
    nth0(Index, List, Elem),
    delete(List, Elem, Remaining),
    random_permutation(Remaining, Rest).

% Delete element from list (first occurrence)
delete([], _, []).
delete([H|T], H, T) :- !.
delete([H|T], Elem, [H|Rest]) :-
    delete(T, Elem, Rest).

% ============================================================================
% API INTEGRATION
% ============================================================================

% API-compatible predicate for genetic algorithm
% genetic_algorithm_api(+NaviosList, +PopSize, +NumGens, +MutRate, +MaxTime, -Seq, -Delay)
genetic_algorithm_api(NaviosList, PopSize, NumGens, MutRate, MaxTime, Seq, Delay) :-
    genetic_algorithm(NaviosList, [PopSize, NumGens, MutRate, MaxTime], Seq, Delay, _Time).

% Default parameters version
genetic_algorithm_default(NaviosList, Seq, Delay) :-
    % Default: PopSize=50, Generations=100, MutationRate=0.1, MaxTime=30s
    genetic_algorithm(NaviosList, [50, 100, 0.1, 30], Seq, Delay, _Time).

% ============================================================================
% TESTING PREDICATES
% ============================================================================

% Test with sample data
test_genetic_algorithm :-
    write('=== TESTING GENETIC ALGORITHM ==='), nl,
    % Sample vessels
    NaviosList = [
        navio(va, 6, 10, 16),
        navio(vb, 23, 9, 7),
        navio(vc, 8, 5, 12),
        navio(vd, 27, 0, 8),
        navio(ve, 36, 12, 0)
    ],
    % Run with default parameters
    genetic_algorithm_default(NaviosList, Seq, Delay),
    write('Final Result: '), write(Seq), nl,
    write('Final Delay: '), write(Delay), nl,
    write('================================='), nl.

% Compare GA vs Optimal vs Heuristics
compare_ga_with_others :-
    write('=== COMPARING ALGORITHMS ==='), nl,
    NaviosList = [
        navio(va, 6, 10, 16),
        navio(vb, 23, 9, 7),
        navio(vc, 8, 5, 12),
        navio(vd, 27, 0, 8),
        navio(ve, 36, 12, 0)
    ],
    
    % Optimal
    write('--- OPTIMAL ---'), nl,
    obtain_seq_shortest_delay(NaviosList, _, OptimalDelay),
    write('Delay: '), write(OptimalDelay), nl, nl,
    
    % Heuristic EAT
    write('--- HEURISTIC EAT ---'), nl,
    heuristic_eat(NaviosList, _, EatDelay),
    write('Delay: '), write(EatDelay), nl, nl,
    
    % Genetic Algorithm
    write('--- GENETIC ALGORITHM ---'), nl,
    genetic_algorithm_default(NaviosList, _, GADelay),
    write('Delay: '), write(GADelay), nl, nl,
    
    write('=== COMPARISON COMPLETE ==='), nl.
