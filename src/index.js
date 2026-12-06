import React from "react";
import Layout from "@fnet/react-layout-asya";

/**
 * A question that is answered by putting things in order: which matters most, which next.
 *
 * It is the frame (@fnet/react-layout-asya) with a list in it. The person picks the options
 * one after another: the first one picked is number 1, the next number 2. What is ranked
 * stands at the top, in its order; picking it again takes its number away. A ranked option
 * can be moved a place up or down with the two buttons beside it.
 *
 * What is about the list is under `input`:
 *
 *   options   the list. Each is a text, or { value, label, description }
 *   required  true: every option has to be ranked (with max: that many)
 *   min       the least number that has to be ranked
 *   max       the most that can be ranked: "your top three"
 *   value     the order to start with: a list of values
 *   labels    the words the form says itself: up, down, ranked, unranked
 *   messages  the words to say: required, min
 *   hint      the words beside the button, or false for none
 *
 * The answer is a list: the values of the ranked options, the first one first.
 */

const LABELS = {
  up: 'Move {label} up',
  down: 'Move {label} down',
  ranked: '{label} is number {n}.',
  unranked: '{label} is not ranked.'
};

const MESSAGES = {
  required: 'Please put all of them in order.',
  min: 'Please rank at least {n}.'
};

// An option as the form uses it, from a text or an object.
const optionOf = (option) => (option !== null && typeof option === 'object'
  ? { value: Object.hasOwn(option, 'value') ? option.value : option.label, label: option.label ?? String(option.value), description: option.description }
  : { value: option, label: String(option) });

const same = (a) => (b) => Object.is(a, b);

// Read by a screen reader, not seen.
const UNSEEN = { position: 'absolute', inlineSize: '1px', blockSize: '1px', overflow: 'hidden', clipPath: 'inset(50%)', whiteSpace: 'nowrap' };

export default (props) => {
  const input = props.input || {};
  const labels = { ...LABELS, ...input.labels };
  const say = (name, n) => (input.messages?.[name] || MESSAGES[name]).replace('{n}', n);
  const word = (name, option, n) => labels[name].replace('{label}', option.label).replace('{n}', n);

  const options = React.useMemo(() => (Array.isArray(input.options) ? input.options : []).map(optionOf), [input.options]);
  const optionWith = (value) => options.find(option => Object.is(option.value, value));

  // How many can be ranked, and how many have to be.
  const most = input.max !== undefined ? Math.min(Number(input.max), options.length) : options.length;
  const least = Math.max(input.required === true ? most : 0, input.min !== undefined ? Math.min(Number(input.min), most) : 0);

  // What is ranked: the values, the first one first.
  const [ranked, setRanked] = React.useState(() => {
    const start = Array.isArray(input.value) ? input.value : [];
    const known = [];
    for (const value of start) if (optionWith(value) && !known.some(same(value))) known.push(value);
    return known.slice(0, most);
  });

  // The order as of the last change, also before the screen was drawn again.
  const latest = React.useRef(ranked);
  latest.current = ranked;

  const [told, setTold] = React.useState('');

  // The row to give the keyboard to once the list is drawn again: a row that moved keeps it.
  const group = React.useRef(null);
  const follow = React.useRef(null);
  React.useEffect(() => {
    if (!follow.current) return;
    const { value, part } = follow.current;
    follow.current = null;
    const at = rows.findIndex(option => Object.is(option.value, value));
    const row = group.current?.querySelectorAll('[data-row]')[at];
    (row?.querySelector(`[data-part="${part}"]:not(:disabled)`) || row?.querySelector('[data-option]'))?.focus({ preventScroll: true });
  });

  const change = (next, option, part = 'option') => {
    latest.current = next;
    follow.current = { value: option.value, part };
    setRanked(next);
    const n = next.findIndex(same(option.value)) + 1;
    setTold(n > 0 ? word('ranked', option, n) : word('unranked', option));
    input.onChange?.({ value: next });
  };

  // Pick an option: it gets the next number, or gives its number back.
  const pick = (option) => {
    const now = latest.current;
    if (now.some(same(option.value))) return change(now.filter(value => !Object.is(value, option.value)), option);
    if (now.length >= most) return undefined;
    return change([...now, option.value], option);
  };

  // Move a ranked option a place up (-1) or down (+1).
  const move = (option, step, part) => {
    const now = latest.current;
    const at = now.findIndex(same(option.value));
    const to = at + step;
    if (at === -1 || to < 0 || to >= now.length) return;
    const next = now.slice();
    [next[at], next[to]] = [next[to], next[at]];
    change(next, option, part);
  };

  // The rows as they are shown: what is ranked first, in its order, then the rest.
  const rows = [
    ...ranked.map(optionWith),
    ...options.filter(option => !ranked.some(same(option.value)))
  ];
  const full = ranked.length >= most;

  const send = (value) => {
    if (typeof props.actionAnswer === 'function') props.actionAnswer(value);
    else props.actionClick?.();
  };

  // What is said when fewer are ranked than asked for. "All of them" is said only when all
  // of them are asked for.
  const tooFew = () => (least === options.length ? say('required') : say('min', least));

  const validate = (value) => (value.length >= least ? true : tooFew());

  const onKeyDown = (event) => {
    const all = [...(group.current?.querySelectorAll('[data-option]') || [])];
    const at = all.indexOf(event.target);
    if (at === -1) return;
    const option = rows[at];

    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      // With Alt the row moves; without, the keyboard moves to the next row.
      if (event.altKey) move(option, step, 'option');
      else all[(at + step + all.length) % all.length]?.focus();
      return;
    }

    if (event.key === ' ') {
      event.preventDefault();
      pick(option);
      return;
    }

    // Enter on an option that is not ranked ranks it; on a ranked one it sends.
    if (event.key === 'Enter' && !ranked.some(same(option.value)) && !full) {
      event.preventDefault();
      pick(option);
    }
  };

  return (
    <Layout
      {...props}
      // An order with nothing in it is no answer to the frame, and it asks validate only
      // about an answer: so when some are asked for, the frame is told that one is required.
      answer={{ value: ranked, required: least > 0, messages: { required: tooFew() }, validate, hint: input.hint }}
      actionAnswer={send}
    >
      <div
        ref={group}
        className="asya-options"
        role="group"
        aria-label={typeof props.title === 'string' ? props.title : undefined}
        onKeyDown={onKeyDown}
      >
        {rows.map((option, index) => {
          const n = ranked.findIndex(same(option.value)) + 1;
          const closed = n === 0 && full;
          return (
            <div key={String(option.value)} data-row="" style={{ display: 'flex', gap: '0.5rem' }}>
              <div
                data-option=""
                data-part="option"
                className="asya-option"
                role="checkbox"
                aria-checked={n > 0}
                aria-disabled={closed || undefined}
                aria-label={n > 0 ? `${n}. ${option.label}` : option.label}
                tabIndex={index === 0 ? 0 : -1}
                onClick={() => pick(option)}
                style={{ flex: 1, minInlineSize: 0, ...(closed ? { opacity: 0.4, cursor: 'default' } : {}) }}
              >
                <span className="asya-key" aria-hidden="true">{n > 0 ? n : ' '}</span>
                <span>
                  {option.label}
                  {option.description && <span className="asya-label" style={{ margin: '0.125rem 0 0', fontWeight: 400 }}>{option.description}</span>}
                </span>
              </div>
              {n > 0 && ranked.length > 1 && (
                <>
                  <button type="button" data-part="up" className="asya-option" disabled={n === 1} aria-label={word('up', option)} onClick={() => move(option, -1, 'up')} style={{ inlineSize: '3rem', flex: 'none', justifyContent: 'center', padding: 0 }}>↑</button>
                  <button type="button" data-part="down" className="asya-option" disabled={n === ranked.length} aria-label={word('down', option)} onClick={() => move(option, 1, 'down')} style={{ inlineSize: '3rem', flex: 'none', justifyContent: 'center', padding: 0 }}>↓</button>
                </>
              )}
            </div>
          );
        })}
      </div>
      <span aria-live="polite" style={UNSEEN}>{told}</span>
    </Layout>
  );
};
