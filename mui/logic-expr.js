// Logic expressions: AND, OR and NOT over leaves an owner gives the meaning of, nested as deep as
// needed. Pure, and the one such tree an app needs: a filter of rows, a rule matching records, any
// condition of all of / any of / not, is a logic expression with leaves of its own.
//
//   group    { op: 'and' | 'or', itemList: [node] }  every one, or any one, of its items holds
//            { op: 'not', itemList: [node] }         exactly one item: holds when it does not. Never
//                                                    several (read as NOR by one, NAND by another):
//                                                    several are negated as a group inside it
//   leaf     any object whose op is not a logic op: its owner's
//   nothing  null, {}, or a group of no items: holds
//
//   logicEval(node, leafEval)              whether it holds (a not of several throws)
//   logicLeafList(node)                    its leaves in order
//   logicText(node, leafText, option)      in words: a and (b or c); option.word words and/or/not
//   logicEditStart(node) / logicEditEnd(node)   as an editor holds it (a group at the top) and back
//   logicOpSet(group, op)                  a group switched to another op, its meaning explicit
//   logicProblem(node, leafProblem)        what keeps it from being kept: a not of no item or of
//                                          several, else the first a leaf lacks
//   logicMap(node, leafMap)                the same tree, each leaf replaced
//   logicDiagramBuild(node, option)        the data of a drawing: leaves at the left, a card per
//                                          group joining its items, the result at the right
//   LogicEditor.jsx, LogicDiagram.jsx      the editor and the drawing

export const LOGIC_OP_LIST = ['and', 'or', 'not'];
// how a group is said where a person chooses it, and what it means
export const LOGIC_LABEL = { and: 'All of', or: 'Any of', not: 'Not' };
export const LOGIC_HINT = { and: 'Holds when every item holds', or: 'Holds when at least one item holds', not: 'Holds when its one item does not hold' };
// how a group is drawn: the operator's own word
export const LOGIC_WORD = { and: 'AND', or: 'OR', not: 'NOT' };
// what is wrong with a not of no item or of several (logic_expr.py says the same)
export const LOGIC_NOT_PROBLEM = 'NOT takes exactly one item: put a group inside it to negate several';

export const logicIsGroup = (node) => LOGIC_OP_LIST.includes(node?.op);
export const logicIsEmpty = (node) => !node || (typeof node === 'object' && Object.keys(node).length === 0) || (logicIsGroup(node) && !(node.itemList ?? []).length);
// a not holding other than one item: never judged, never read as and or as or
const logicNotIsWrong = (node) => node?.op === 'not' && (node.itemList ?? []).length !== 1;

export function logicEval(node, leafEval) {
  if (logicIsEmpty(node)) return true;
  if (!logicIsGroup(node)) return Boolean(leafEval(node));
  if (logicNotIsWrong(node)) throw new Error(LOGIC_NOT_PROBLEM);
  const resultList = node.itemList.map((item) => logicEval(item, leafEval));
  if (node.op === 'and') return resultList.every(Boolean);
  if (node.op === 'or') return resultList.some(Boolean);
  return !resultList[0];
}

export function logicLeafList(node, out = []) {
  if (logicIsEmpty(node)) return out;
  if (logicIsGroup(node)) for (const item of node.itemList ?? []) logicLeafList(item, out);
  else out.push(node);
  return out;
}

export function logicMap(node, leafMap) {
  if (logicIsEmpty(node)) return node;
  if (!logicIsGroup(node)) return leafMap(node);
  return { ...node, itemList: (node.itemList ?? []).map((item) => logicMap(item, leafMap)) };
}

// The order of words is a language's own: "not ({text})" is a template the language words, filled
// here; a value holding braces is never read as a place
const sentenceFill = (template, param) => template.replace(/\{(\w+)\}/g, (found, key) => (key in param ? String(param[key]) : found));
export const LOGIC_NOT_SENTENCE = 'not ({text})';

export function logicText(node, leafText, option = {}, isTop = true) {
  const { word = (text) => text } = option;
  if (logicIsEmpty(node)) return '';
  if (!logicIsGroup(node)) return leafText(node);
  // the item of a not stands in the not's own parentheses: not (a or b)
  const partList = (node.itemList ?? []).map((item) => logicText(item, leafText, option, node.op === 'not')).filter(Boolean);
  if (!partList.length) return '';
  // not (its one item); several (a wrong form, logicProblem says so) are listed as they are, never
  // joined by and or by or
  if (node.op === 'not') return sentenceFill(word(LOGIC_NOT_SENTENCE), { text: partList.join(', ') });
  if (partList.length === 1) return partList[0];
  const joined = partList.join(` ${word(node.op)} `);
  return isTop ? joined : `(${joined})`;
}

// as an editor holds it: always a group at the top; and back: nothing when it holds nothing, a group
// of one item as that item; a not stays a not of its item, and goes when its item is nothing
export const logicEditStart = (node) => (logicIsEmpty(node) ? { op: 'and', itemList: [] } : logicIsGroup(node) ? node : { op: 'and', itemList: [node] });
export function logicEditEnd(node) {
  if (logicIsEmpty(node)) return null;
  if (!logicIsGroup(node)) return node;
  const itemList = (node.itemList ?? []).map(logicEditEnd).filter(Boolean);
  if (!itemList.length) return null;
  return node.op !== 'not' && itemList.length === 1 ? itemList[0] : { ...node, itemList };
}

// A group switched to another op by a person, meaning what it shows. To not: several items are first
// put in a group of the op they had, so it reads not (a and b), never a not of several; one item is
// negated as it is. From not: its one item is kept (a group of the op chosen, holding nothing else,
// gives its items back, so and → not → and comes back as it was)
export function logicOpSet(group, op) {
  const itemList = group.itemList ?? [];
  if (op === group.op) return group;
  if (op === 'not') return { ...group, op, itemList: itemList.length > 1 ? [{ op: group.op, itemList }] : itemList };
  const [inner] = itemList;
  const isInnerTaken = group.op === 'not' && itemList.length === 1 && inner?.op === op && Object.keys(inner).every((key) => key === 'op' || key === 'itemList');
  return { ...group, op, itemList: isInnerTaken ? inner.itemList ?? [] : itemList };
}

export function logicProblem(node, leafProblem) {
  if (logicNotIsWrong(node)) return LOGIC_NOT_PROBLEM;
  if (logicIsEmpty(node)) return '';
  if (logicIsGroup(node)) return (node.itemList ?? []).map((item) => logicProblem(item, leafProblem)).find(Boolean) ?? '';
  return leafProblem(node) || '';
}

// ---------- the drawing

const LEAF_WIDTH = 230;
const GROUP_WIDTH = 74;
const RESULT_WIDTH = 150;
// two ends, what holding means and what not holding means: how wide, how far from the middle, the room of their labels
const ANSWER_WIDTH = 210;
const ANSWER_RISE = 42;
const ANSWER_GAP = 34;
const ANSWER_TURN = 62;
const COLUMN_GAP = 56;
const ROW_HEIGHT = 64;
const GROUP_TONE = { and: 'amber', or: 'blue', not: 'rose' };
const DEFAULTS = { connection: { renderer: { type: 'smoothstep' }, markerEnd: 'arrowClosed', style: { stroke: '#94a3b8', strokeWidth: 1.25 } } };

// option:
//   leafCardOf(leaf)  { title, text?, tone? }: what a leaf says on its card
//   result            { title, text?, tone? }: the card the expression ends on (what holding means), or none
//   otherwise         { title, text?, tone? }: beside result, what not holding means: the expression then ends on one
//                     of the two, each reached by a line saying Yes or No
//   leafY             [y]: where each leaf stands, in their order (an owner drawing what leads to them); absent,
//                     one under another
//   word(text)        the wording of a label in the language shown
// A group is a card of its operator (AND, OR, NOT) to the right of its items, at the middle of them; the
// leaves stand one under another at the left, in their order, so a reader reads it as the tree it is
export function logicDiagramBuild(node, { leafCardOf, result = null, otherwise = null, leafY = null, word = (text) => text } = {}) {
  const nodes = [];
  const connections = [];
  if (logicIsEmpty(node)) return { defaults: DEFAULTS, nodes, connections };
  // how many columns of groups stand right of the leaves under a node
  const heightOf = (one) => (logicIsGroup(one) ? 1 + Math.max(0, ...(one.itemList ?? []).map(heightOf)) : 0);
  const columnCount = heightOf(node);
  const xOf = (column) => (column === 0 ? 0 : LEAF_WIDTH + COLUMN_GAP + (column - 1) * (GROUP_WIDTH + COLUMN_GAP));
  let row = 0;
  let count = 0;
  // answers { id, y } of the node placed
  const place = (one, column) => {
    const id = `n${count++}`;
    if (!logicIsGroup(one)) {
      const card = leafCardOf(one) ?? {};
      const y = leafY?.[row] ?? row * ROW_HEIGHT;
      row += 1;
      nodes.push({ id, renderer: { type: 'card-note' }, position: { x: 0, y }, size: { width: LEAF_WIDTH, height: 'auto' },
        data: { title: card.title ?? '', text: card.text ?? '', tone: card.tone ?? 'slate' }, handles: [{ id: 'out', direction: 'out', anchor: { side: 'right' } }] });
      return { id, y };
    }
    const placedList = (one.itemList ?? []).map((item) => place(item, column - 1));
    const y = placedList.length ? (placedList[0].y + placedList[placedList.length - 1].y) / 2 : row * ROW_HEIGHT;
    if (!placedList.length) row += 1;
    nodes.push({ id, renderer: { type: 'card-label' }, position: { x: xOf(column), y: y + 8 },
      data: { title: word(LOGIC_WORD[one.op]), icon: 'split', tone: GROUP_TONE[one.op] },
      handles: [{ id: 'in', direction: 'in', anchor: { side: 'left' }, isMarkerHidden: true }, { id: 'out', direction: 'out', anchor: { side: 'right' }, isMarkerHidden: true }] });
    for (const placed of placedList) connections.push({ id: `${placed.id}>${id}`, source: { nodeId: placed.id, handleId: 'out' }, target: { nodeId: id, handleId: 'in' } });
    return { id, y };
  };
  const top = place(node, columnCount);
  if (result) {
    const end = (id, said, tone, y, label) => {
      nodes.push({ id, renderer: { type: 'card-note' }, position: { x: xOf(columnCount + 1) + (label ? ANSWER_GAP : 0), y }, size: { width: otherwise ? ANSWER_WIDTH : RESULT_WIDTH, height: 'auto' },
        data: { title: said.title ?? '', text: said.text ?? '', tone: said.tone ?? tone }, handles: [{ id: 'in', direction: 'in', anchor: { side: 'left' } }] });
      connections.push({ id: `${top.id}>${id}`, source: { nodeId: top.id, handleId: 'out' }, target: { nodeId: id, handleId: 'in' },
        // turned once, so that its answer stands on the level part before the card
        ...(label ? { label: { text: label, position: 0.77 }, route: { anchorList: [{ along: 1, x: -ANSWER_TURN, y: 0 }] } } : {}) });
    };
    end('result', result, 'green', otherwise ? top.y - ANSWER_RISE : top.y, otherwise ? word('Yes') : '');
    if (otherwise) end('otherwise', otherwise, 'red', top.y + ANSWER_RISE, word('No'));
  }
  return { defaults: DEFAULTS, nodes, connections };
}
