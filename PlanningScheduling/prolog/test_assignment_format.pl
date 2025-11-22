% Quick test for assignments format
:- consult('vessel_scheduling.pl').

test_assignments :-
    NaviosList = [
        navio(va, 6, 10, 16),
        navio(vb, 23, 9, 7),
        navio(vc, 8, 5, 12)
    ],
    
    write('Testing EAT heuristic...'), nl,
    heuristic_eat_with_assignments(NaviosList, Assignments, TotalDelay),
    
    write('Total Delay: '), write(TotalDelay), nl,
    write('Assignments:'), nl,
    print_assignments(Assignments),
    nl.

print_assignments([]).
print_assignments([assignment(V, Start, End, Delay)|Rest]) :-
    format('  ~w: Start=~w, End=~w, Delay=~w~n', [V, Start, End, Delay]),
    print_assignments(Rest).

% Run test
:- initialization(test_assignments, main).
