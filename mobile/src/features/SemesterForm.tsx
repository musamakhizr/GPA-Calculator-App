import { useState } from 'react';

import { makeTerm, SEASONS, suggestTerm, termName, termSeason, termYear, type Semester, type Term } from '../domain/semesters';
import { Button } from '../kit/components/Button';
import { Notice } from '../kit/components/Card';
import { NumberStepper, Segments } from '../kit/components/Choices';
import { Sheet } from '../kit/components/Sheet';

type Props = {
  open: boolean;
  semesters: Semester[];
  today: string;
  /** The semester to change. Without it the form is for a new one. */
  semester?: Semester;
  onClose: () => void;
  onSave: (term: Term) => void;
};

const OPTIONS = SEASONS.map((label, value) => ({ value, label }));

export function SemesterForm({ open, semesters, today, semester, onClose, onSave }: Props) {
  // Null as long as nothing is chosen: then the form follows what fits best.
  const [chosen, setChosen] = useState<Term | null>(null);
  const term = chosen ?? semester?.term ?? suggestTerm(semesters, today);
  const taken = semesters.some((other) => other.term === term && other.id !== semester?.id);
  const thisYear = Number(today.slice(0, 4));

  function close() {
    setChosen(null);
    onClose();
  }

  return (
    <Sheet
      open={open}
      title={semester ? 'Change the semester' : 'New semester'}
      onClose={close}
      footer={
        <Button
          label={`Save ${termName(term)}`}
          disabled={taken}
          onPress={() => {
            onSave(term);
            setChosen(null);
          }}
        />
      }
    >
      <Segments label="Season" options={OPTIONS} value={termSeason(term)} onChange={(season) => setChosen(makeTerm(termYear(term), season))} />
      <NumberStepper label="Year" value={termYear(term)} min={thisYear - 15} max={thisYear + 6} onChange={(year) => setChosen(makeTerm(year, termSeason(term)))} />
      {taken ? <Notice tone="warn">{`${termName(term)} is in the list already.`}</Notice> : null}
    </Sheet>
  );
}
