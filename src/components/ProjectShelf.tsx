import { type FormEvent, useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "../lib/supabase";

type DesignProject = {
  id: string;
  name: string;
  room_note: string | null;
  created_at: string;
};

export function ProjectShelf() {
  const [user, setUser] = useState<User | null>(null);
  const [projects, setProjects] = useState<DesignProject[]>([]);
  const [name, setName] = useState("");
  const [roomNote, setRoomNote] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    void supabase.auth.getUser().then(({ data }) => setUser(data.user));

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) {
      setProjects([]);
      return;
    }

    void supabase
      .from("design_projects")
      .select("id, name, room_note, created_at")
      .order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (error) setMessage(error.message);
        else setProjects((data ?? []) as DesignProject[]);
      });
  }, [user]);

  async function saveProject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user || !name.trim()) return;

    const { data, error } = await supabase
      .from("design_projects")
      .insert({
        user_id: user.id,
        name: name.trim(),
        room_note: roomNote.trim() || null,
      })
      .select("id, name, room_note, created_at")
      .single();

    if (error) {
      setMessage(error.message);
      return;
    }

    setProjects((current) => [data as DesignProject, ...current]);
    setName("");
    setRoomNote("");
    setMessage("Project saved.");
  }

  if (!user) {
    return (
      <section className="step-card">
        <h2>Save your design projects</h2>
        <p className="step-description">Sign in to save private projects.</p>
      </section>
    );
  }

  return (
    <section className="step-card">
      <h2>Your saved projects</h2>
      <p className="step-description">Only you can see these records.</p>

      <form onSubmit={(event) => void saveProject(event)}>
        <input
          className="pin-input"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Project name"
          maxLength={120}
          required
        />
        <input
          className="pin-input"
          value={roomNote}
          onChange={(event) => setRoomNote(event.target.value)}
          placeholder="Room note (optional)"
        />
        <button className="create-button" type="submit">
          Save project
        </button>
      </form>

      {message && <p role="status">{message}</p>}

      <ul>
        {projects.map((project) => (
          <li key={project.id}>
            <strong>{project.name}</strong>
            {project.room_note ? ` — ${project.room_note}` : ""}
          </li>
        ))}
      </ul>
    </section>
  );
}
