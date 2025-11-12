% Test heuristics with multiple datasets

:- dynamic heuristic_result/4.

test_heuristics_study :-
    write('═══════════════════════════════════════════'), nl,
    write('    HEURISTICS QUALITY STUDY (10 Datasets)  '), nl,
    write('═══════════════════════════════════════════'), nl, nl,
    
    retractall(heuristic_result(_, _, _, _)),
    
    % Test 10 different datasets
    forall(between(1, 10, ID),
           test_dataset(ID)),
    
    % Summary
    nl,
    write('═══════════════════════════════════════════'), nl,
    write('             OVERALL SUMMARY                '), nl,
    write('═══════════════════════════════════════════'), nl,
    
    aggregate_results.

test_dataset(ID) :-
    nl,
    format('───── Dataset ~w ─────~n', [ID]),
    
    % Generate random dataset
    generate_random_vessels(10),
    
    % Test all heuristics
    heuristic_eat(_, DEAT, _),
    heuristic_edt(_, DEDT, _),
    heuristic_spt(_, DSPT, _),
    heuristic_mst(_, DMST, _),
    heuristic_spt_improved(_, DSPTI, _),
    heuristic_custom_weighted(_, DCustom, _),
    
    % Store results
    assertz(heuristic_result(ID, eat, DEAT, _)),
    assertz(heuristic_result(ID, edt, DEDT, _)),
    assertz(heuristic_result(ID, spt, DSPT, _)),
    assertz(heuristic_result(ID, mst, DMST, _)),
    assertz(heuristic_result(ID, spt_improved, DSPTI, _)),
    assertz(heuristic_result(ID, custom, DCustom, _)).

aggregate_results :-
    findall(D, heuristic_result(_, eat, D, _), EAT_List),
    findall(D, heuristic_result(_, edt, D, _), EDT_List),
    findall(D, heuristic_result(_, spt, D, _), SPT_List),
    findall(D, heuristic_result(_, mst, D, _), MST_List),
    findall(D, heuristic_result(_, spt_improved, D, _), SPTI_List),
    findall(D, heuristic_result(_, custom, D, _), Custom_List),
    
    average(EAT_List, AvgEAT),
    average(EDT_List, AvgEDT),
    average(SPT_List, AvgSPT),
    average(MST_List, AvgMST),
    average(SPTI_List, AvgSPTI),
    average(Custom_List, AvgCustom),
    
    format('Average Delays:~n'),
    format('  EAT:          ~2f hours~n', [AvgEAT]),
    format('  EDT:          ~2f hours~n', [AvgEDT]),
    format('  SPT:          ~2f hours~n', [AvgSPT]),
    format('  MST:          ~2f hours~n', [AvgMST]),
    format('  SPT Improved: ~2f hours~n', [AvgSPTI]),
    format('  Custom:       ~2f hours~n', [AvgCustom]),
    nl,
    
    % Identify best 2
    Heuristics = [(AvgEAT, 'EAT'), (AvgEDT, 'EDT'), (AvgSPT, 'SPT'), 
                  (AvgMST, 'MST'), (AvgSPTI, 'SPT Improved'), (AvgCustom, 'Custom')],
    sort(Heuristics, [(Best1Score, Best1), (Best2Score, Best2)|_]),
    
    format('🏆 Best 2 Heuristics:~n'),
    format('   1. ~w (~2f hours avg)~n', [Best1, Best1Score]),
    format('   2. ~w (~2f hours avg)~n', [Best2, Best2Score]).

average(List, Avg) :-
    length(List, N),
    sum_list(List, Sum),
    Avg is Sum / N.
