export default function AttendeeCard({ attendee, onInterested }) {
  return (
    <div className="rounded-xl bg-slate-900 border border-slate-700 p-4 space-y-2">
      <h3 className="text-xl font-semibold">{attendee.name}</h3>
      <p className="text-sm text-slate-300">{attendee.bio}</p>
      <p className="text-sm"><b>Skills:</b> {attendee.skills?.join(", ")}</p>
      <p className="text-sm"><b>Interests:</b> {attendee.interests?.join(", ")}</p>
      <p className="text-sm"><b>Goals:</b> {attendee.goals?.join(", ")}</p>
      <button
        onClick={() => onInterested(attendee._id)}
        className="mt-2 px-4 py-2 rounded-lg bg-cyan-500 text-slate-900 font-semibold"
      >
        Interested
      </button>
    </div>
  );
}
