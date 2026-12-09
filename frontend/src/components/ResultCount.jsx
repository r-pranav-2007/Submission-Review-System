// "Showing 3 of 8 submissions", announced politely when it changes. The live
// region stays mounted so the first change is announced too.
export default function ResultCount({ shown, total, visible }) {
  return (
    <p className="result-count" aria-live="polite">
      {visible && `Showing ${shown} of ${total} submission${total === 1 ? '' : 's'}`}
    </p>
  )
}
