/** Placeholder shown while engine data streams in. */
export function CardSkeleton({ height = 160 }: { height?: number }) {
  return <div className="card skel" style={{ height }} aria-hidden="true" />;
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="tbox" aria-busy="true" aria-label="Loading">
      <table>
        <tbody>
          {Array.from({ length: rows }, (_, i) => (
            <tr key={i}>
              <td><span className="skel-line" /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
