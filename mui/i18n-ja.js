// The Japanese of the words the components of the kit draw themselves, keyed by the English text. An app
// joins it to its own dictionary and gives its t to the host (README.md#the-host); the words an app hands
// a component (a title, the reason a control cannot be used) are the app's own dictionary's.
export const JA_COMPONENTS = {
  // many things shown as icons or as a list (ItemGallery, PageModeSwitch)
  Icons: 'アイコン',
  List: '一覧',
  'Each as an icon': 'それぞれをアイコンで表示',
  'One a row, in columns': '1件1行、列に分けて表示',
  // a questionnaire, one question a step (StepDialog)
  Next: '次へ',
  'Steps': 'ステップ',
  'Step {at} of {count}': '手順 {at}/{count}',
  'This is the first question: nothing before it to go back to.': '最初の質問です：戻る先はありません。',
  // rows a person puts in order (ReorderTable)
  Order: '順序',
  'Move {name} up': '{name}を上へ',
  'Move {name} down': '{name}を下へ',
  'Drag to reorder {name}': '{name}をドラッグして並べ替え',
  'Drag to reorder; arrow keys also move it': 'ドラッグで並べ替え（矢印キーでも移動できます）',
  // the order a list is shown in (OrderSwitch)
  'How the list is ordered': '一覧の並び順',
  'Ordered by {mode}': '{mode}順',
  Ascending: '昇順',
  Descending: '降順',
  'The order given by dragging has no other way up': 'ドラッグで決めた並び順には逆順がありません',
  // many rows read a page at a time (PagerBar)
  Rows: '行',
  'First page': '最初のページ',
  'Previous page': '前のページ',
  'Next page': '次のページ',
  'Last page': '最後のページ',
  'Rows a page': '1ページの行数',
  '{count} a page': '{count} 行/ページ',
  '{first}–{last} of {total}': '{first}–{last} / {total}',
  '{first}–{last}': '{first}–{last}',
  'No rows': '行なし',
  'This is the first page.': '最初のページです。',
  'This is the last page.': '最後のページです。',
  'How many rows there are is not known yet.': '行数がまだ分かりません。',
  'The page is being read: a moment.': 'ページを読み込み中です。少々お待ちください。',
  // why a control cannot be used, said by the components themselves
  'None is shown.': '表示中のものがありません。',
  'It cannot be changed now.': '今は変更できません。',
  'Wait until it is done.': '終わるまでお待ちください。',
  // things ticked in a tree (TreeView tickOf), and chosen out of a tree into a list of one's own (TreePick)
  'Tick {name}': '{name}を選択',
  'What there is': 'ここにあるもの',
  Chosen: '選んだもの',
  'Nothing to choose from.': '選べるものがありません。',
  'Nothing is chosen yet: tick things on the left.': 'まだ何も選んでいません。左の一覧でチェックを入れてください。',
  'Take everything out': 'すべて外す',
  'Take it out': '外す',
  'Take {name} out': '{name}を外す',
  'Name it for here': 'ここでの名前を付ける',
  'Name {name} for here': '{name}にここでの名前を付ける',
  'was {name}': '元の名前：{name}',
  'Drag a row to put it in another place.': '行をドラッグすると順序を変えられます。',
  // a logic expression edited (LogicEditor, logic-expr.js): its groups, what each means, a not of one item
  'All of': 'すべて',
  'Any of': 'いずれか',
  Not: 'ではない',
  'Holds when every item holds': 'すべての項目が成り立つとき成り立つ',
  'Holds when at least one item holds': 'いずれかの項目が成り立つとき成り立つ',
  'Holds when its one item does not hold': 'その 1 つの項目が成り立たないとき成り立つ',
  'NOT takes exactly one item: put a group inside it to negate several': 'NOT の項目は 1 つだけです：複数を否定するには、中にグループを置いてください',
  'NOT takes exactly one item: add to the group inside it.': 'NOT の項目は 1 つだけです：中のグループに追加してください。',
  'NOT takes exactly one item. To negate several: choose All of or Any of, add them, then choose Not again.': 'NOT の項目は 1 つだけです。複数を否定するには、「すべて」か「いずれか」を選んで項目を追加し、もう一度「ではない」を選んでください。',
  'Add the one item it negates.': '否定する項目を 1 つ追加してください。',
  // TextDiff
  'The two are the same.': '2 つは同じです。',
  'Spacing alone: the same words': '空白だけの違い：文字は同じ',
  'An empty line': '空行',
};
