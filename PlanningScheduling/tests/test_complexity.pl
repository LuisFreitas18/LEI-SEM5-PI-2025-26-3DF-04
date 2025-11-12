% Run complexity study for multiple problem sizes

test_all_sizes :-
    write('Starting comprehensive complexity study...'), nl,
    write('This will test sizes 5 through 11'), nl, nl,
    test_size(5),
    test_size(6),
    test_size(7),
    test_size(8),
    test_size(9),
    test_size(10),
    test_size(11).

test_size(N) :-
    nl,
    write('════════════════════════════════════════'), nl,
    format('Testing with ~w vessels~n', [N]),
    write('════════════════════════════════════════'), nl,
    
    % Load appropriate dataset
    configure_dataset(N),
    
    % Run complexity study
    complexity_study(SeqBest, SMin, SMax, SAvg, Time),
    
    % Save results for later analysis
    assertz(result(N, SMin, SMax, SAvg, Time)),
    nl.

configure_dataset(5) :- 
    retractall(vessel(_, _, _, _, _)),
    assertz(vessel(va, 6, 63, 10, 16)),
    assertz(vessel(vb, 23, 50, 9, 7)),
    assertz(vessel(vc, 8, 40, 5, 12)),
    assertz(vessel(vd, 27, 40, 0, 8)),
    assertz(vessel(ve, 36, 70, 12, 0)).

configure_dataset(6) :-
    configure_dataset(5),
    assertz(vessel(vf, 40, 60, 8, 6)).

% ... continue for 7, 8, 9, 10, 11

% Generate CSV output for graphing
export_results_csv :-
    open('complexity_results.csv', write, Stream),
    write(Stream, 'Size,MinDelay,MaxDelay,AvgDelay,Time\n'),
    forall(result(N, Min, Max, Avg, T),
           format(Stream, '~w,~w,~w,~2f,~6f~n', [N, Min, Max, Avg, T])),
    close(Stream),
    write('Results exported to complexity_results.csv'), nl.
