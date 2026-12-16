// The rows of two versions of a text laid side by side (TextDiff, layout split), pure: the lines of a hunk
// as git gives them (kept, taken out, put in, in that order) laid in rows of two sides, the version before
// at the left, the one after at the right, each side in its own order.
//
//   splitRowList(lineList)   [{ before?: line, after?: line }]
//     a line kept               one row, the same line on both sides
//     lines taken out and put in (a run of them between two lines kept) aligned row by row: a line taken
//                               out beside **the line put in for it** (its pieces are its own: what stayed of
//                               the two is the same words, pieceList), else a line with words beside a line
//                               with words, an empty line beside an empty line, in their order; a line with
//                               nothing for it stands alone, its other side empty (those taken out first)
//   PAIR_GRID_MAX            a run larger than this (lines taken out × put in) is aligned by its order alone
//
//   line   { kind: same | removed | added, text, from?, to?, isSpacing?, pieceList? } (TextDiff's)

export const PAIR_GRID_MAX = 40000;

const isBlank = (line) => !String(line.text ?? '').trim();

// what stayed of a line changed inside (its pieces kept): the same words on both sides of a pair
const keptTextOf = (line) => (line.pieceList?.length ? line.pieceList.filter((one) => one.kind === 'same').map((one) => one.text).join('') : '');

// a run aligned by the order of its lines alone: an empty line beside an empty line, a line with words
// beside a line with words
function orderRowList(removedList, addedList) {
  const out = [];
  let i = 0;
  let j = 0;
  while (i < removedList.length || j < addedList.length) {
    const before = removedList[i];
    const after = addedList[j];
    if (before && after && isBlank(before) === isBlank(after)) {
      out.push({ before, after });
      i += 1;
      j += 1;
    } else if (before && (!after || isBlank(before))) {
      out.push({ before });
      i += 1;
    } else {
      out.push({ after });
      j += 1;
    }
  }
  return out;
}

// a run aligned as a whole: the most pairs a line taken out can have beside a line put in, a line and the
// line put in for it outweighing any others (the alignment of two sequences: the score of a cell is the
// best of what is before it)
function bestRowList(removedList, addedList) {
  const n = removedList.length;
  const m = addedList.length;
  const kept = addedList.map(keptTextOf);
  const isOwn = Math.min(n, m) + 1;
  const weightOf = (i, j) => {
    const before = removedList[i];
    const after = addedList[j];
    const text = keptTextOf(before);
    if (text && text === kept[j]) return isOwn;
    return isBlank(before) === isBlank(after) ? 1 : 0;
  };
  const width = m + 1;
  const score = new Float64Array((n + 1) * width);
  for (let i = 1; i <= n; i += 1) {
    for (let j = 1; j <= m; j += 1) {
      const weight = weightOf(i - 1, j - 1);
      score[i * width + j] = Math.max(score[(i - 1) * width + j], score[i * width + j - 1], weight ? score[(i - 1) * width + j - 1] + weight : 0);
    }
  }
  // back from the end: what is alone is left alone as late as it can be (a pair stands as early as it can),
  // a line put in alone after one taken out alone
  const out = [];
  let i = n;
  let j = m;
  while (i > 0 || j > 0) {
    const here = score[i * width + j];
    if (j > 0 && score[i * width + j - 1] === here) {
      out.push({ after: addedList[j - 1] });
      j -= 1;
    } else if (i > 0 && score[(i - 1) * width + j] === here) {
      out.push({ before: removedList[i - 1] });
      i -= 1;
    } else {
      out.push({ before: removedList[i - 1], after: addedList[j - 1] });
      i -= 1;
      j -= 1;
    }
  }
  return out.reverse();
}

function runRowList(run) {
  const removedList = run.filter((one) => one.kind === 'removed');
  const addedList = run.filter((one) => one.kind === 'added');
  if (!removedList.length || !addedList.length || removedList.length * addedList.length > PAIR_GRID_MAX) return orderRowList(removedList, addedList);
  return bestRowList(removedList, addedList);
}

export function splitRowList(lineList) {
  const out = [];
  let run = [];
  const runEnd = () => {
    if (run.length) out.push(...runRowList(run));
    run = [];
  };
  for (const line of lineList ?? []) {
    if (line.kind === 'same') {
      runEnd();
      out.push({ before: line, after: line });
    } else {
      run.push(line);
    }
  }
  runEnd();
  return out;
}
