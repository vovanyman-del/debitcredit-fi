import { Arrow } from '../pages/InsideDetails';
import './journey.css';

type Choice = { title: string; desc: string };

export function JourneyChoice({ items, selected, title, name, onSelect }: {
  items: Choice[];
  selected: number;
  title: string;
  name: string;
  onSelect: (index: number) => void;
}) {
  return (
    <fieldset className="journey-choice">
      <legend className="sr-only">{title}</legend>
      {items.map((item, index) => (
        <label key={index}>
          <input type="radio" name={name} value={index} checked={selected === index}
            aria-controls={name + '-' + index} onChange={() => onSelect(index)} />
          <span className="journey-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
          <span>{item.title}</span>
          <Arrow />
        </label>
      ))}
    </fieldset>
  );
}

export function JourneyDescription({ name, items, selected }: {
  name: string;
  items: Choice[];
  selected: number;
}) {
  return (
    <div aria-live="polite" aria-atomic="true">
      {items.map((item, index) => (
        <div key={index} className="journey-description" hidden={selected !== index} id={name + '-' + index}>
          <h3>{item.title}</h3>
          <p>{item.desc}</p>
        </div>
      ))}
    </div>
  );
}
