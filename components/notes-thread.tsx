import { NoteReply } from "./note-reply";
import { dateTime } from "@/lib/format";
import type { Note } from "@/lib/types";

function who(author: Note["author"], viewer: "client" | "admin") {
  if (author === "admin") return "WaveZ";
  return viewer === "client" ? "Ty" : "Klient";
}

export function NotesThread({ notes, viewer, allowReply = false }: { notes: Note[]; viewer: "client" | "admin"; allowReply?: boolean }) {
  const roots = notes.filter((n) => !n.parent_id);
  if (!roots.length) return <div className="empty small" style={{ marginBottom: 18 }}>Brak uwag</div>;

  const replies = new Map<string, Note[]>();
  for (const n of notes) {
    if (!n.parent_id) continue;
    const list = replies.get(n.parent_id);
    if (list) list.push(n);
    else replies.set(n.parent_id, [n]);
  }

  return (
    <div className="notes">
      {roots.map((note) => {
        const thread = replies.get(note.id) ?? [];
        return (
          <div key={note.id} className="note-thread">
            <div className={`note ${note.author === "admin" ? "admin" : ""}`}>
              <div className="note-head">
                <strong>{who(note.author, viewer)}</strong>
                <time dateTime={note.created_at}>{dateTime(note.created_at)}</time>
              </div>
              <p>{note.body}</p>
            </div>
            {thread.length ? (
              <div className="note-replies">
                {thread.map((reply) => (
                  <div key={reply.id} className={`note ${reply.author === "admin" ? "admin" : ""}`}>
                    <div className="note-head">
                      <span className="note-who">
                        <strong>{who(reply.author, viewer)}</strong>
                        <span className="note-tag">odpowiedź</span>
                      </span>
                      <time dateTime={reply.created_at}>{dateTime(reply.created_at)}</time>
                    </div>
                    <p>{reply.body}</p>
                  </div>
                ))}
              </div>
            ) : null}
            {allowReply && note.author === "client" ? <NoteReply productId={note.product_id} noteId={note.id} /> : null}
          </div>
        );
      })}
    </div>
  );
}
