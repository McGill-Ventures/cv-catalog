import { createClient } from "@supabase/supabase-js";
import { PDFDocument, StandardFonts } from "@cantoo/pdf-lib";
import { CV_BUCKET, TRACKS, cvPath } from "../src/lib/rules.ts";
import type { Track } from "../src/lib/rules.ts";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const key = process.env.SUPABASE_SECRET_KEY ?? "";
const host = url ? new URL(url).hostname : "";
if (!["127.0.0.1", "localhost"].includes(host)) {
  throw new Error(`Refusing to seed ${url || "(unset NEXT_PUBLIC_SUPABASE_URL)"}: local Supabase only.`);
}
if (!key) throw new Error("SUPABASE_SECRET_KEY is not set.");

const supabase = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

type Seed = { name: string; email: string; bio: string; tracks: Track[]; pages: 1 | 2 };

const [VC, AI, ENG, OPS] = TRACKS;
const seeds: Seed[] = [
  { name: "Trần Minh Anh", email: "tran.minh.anh", bio: "Finance student who loves early-stage deals.", tracks: [VC], pages: 1 },
  { name: "Zoë Lefèvre", email: "zoe.lefevre", bio: "Third-year math and CS student building recommendation models. Previously a data intern at a Montreal logistics startup, where I cut report generation time by 70 percent. Looking for applied ML roles.", tracks: [AI, ENG], pages: 2 },
  { name: "José Núñez", email: "jose.nunez", bio: "Full-stack engineer, TypeScript and Postgres.", tracks: [ENG], pages: 1 },
  { name: "Nguyễn Thị Hồng Ánh", email: "nguyen.thi.hong.anh", bio: "Product-minded operator. I ran a campus food-sharing pilot with 400 weekly users, then helped two seed-stage startups with go-to-market. I like turning messy processes into simple ones and shipping fast with small teams.", tracks: [OPS, VC], pages: 2 },
  { name: "Amélie Tremblay", email: "amelie.tremblay", bio: "Equity research club analyst focused on cleantech and energy transition.", tracks: [VC], pages: 1 },
  { name: "Søren Østergaard", email: "soren.ostergaard", bio: "Exchange student from Copenhagen. Robotics, embedded systems, and a soft spot for hardware startups.", tracks: [ENG, AI], pages: 2 },
  { name: "Priya Raghunathan", email: "priya.raghunathan", bio: "Analytics lead for a student-run consulting group. SQL, dbt, and a lot of dashboards that people actually open.", tracks: [AI], pages: 1 },
  { name: "Lê Hoàng Phúc", email: "le.hoang.phuc", bio: "Backend and infra. Open-source contributor.", tracks: [ENG, OPS], pages: 1 },
  { name: "François-Xavier Gagnon", email: "francois.xavier.gagnon", bio: "Aspiring VC associate. Wrote a weekly newsletter on Quebec startups for two years, interviewed 30 founders, and co-organised a 200-person pitch night. Strong with market maps and diligence memos. Fluent in English and French.", tracks: [VC, OPS, AI], pages: 2 },
  { name: "Aïcha Benali", email: "aicha.benali", bio: "Designer turned product manager. Shipped a fintech onboarding flow that lifted activation by 18 percent.", tracks: [OPS], pages: 1 },
  { name: "Łukasz Kowalski", email: "lukasz.kowalski", bio: "Quant-curious engineer. Python, C++, and market microstructure.", tracks: [VC, ENG], pages: 2 },
  { name: "Đặng Quốc Bảo", email: "dang.quoc.bao", bio: "Computer vision and NLP researcher in a McGill lab. Two workshop papers, one internship at a health-tech startup.", tracks: [AI], pages: 1 },
];

// Helvetica only encodes WinAnsi, so reduce to plain ASCII.
const ascii = (s: string) =>
  s.normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/g, "d").replace(/Đ/g, "D").replace(/ł/g, "l").replace(/Ł/g, "L").replace(/ø/g, "o").replace(/Ø/g, "O").replace(/[^\x20-\x7e]/g, "?");

function wrap(text: string, max: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const w of text.split(" ")) {
    if (line && (line + " " + w).length > max) {
      lines.push(line);
      line = w;
    } else line = line ? `${line} ${w}` : w;
  }
  if (line) lines.push(line);
  return lines;
}

async function makeCv(s: Seed): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  for (let p = 0; p < s.pages; p++) {
    const page = doc.addPage([612, 792]);
    let y = 740;
    const draw = (t: string, size: number, f = font) => {
      page.drawText(ascii(t), { x: 54, y, size, font: f });
      y -= size + 8;
    };
    if (p === 0) {
      draw(s.name, 24, bold);
      draw(`${s.email}@mail.mcgill.ca`, 11);
      y -= 10;
      draw("Summary", 14, bold);
      for (const l of wrap(s.bio, 85)) draw(l, 11);
      y -= 10;
      draw("Tracks", 14, bold);
      draw(s.tracks.join(", "), 11);
    } else {
      draw("Experience", 14, bold);
    }
    y -= 10;
    for (let i = 0; i < 6; i++) {
      draw(`Role ${p * 6 + i + 1}, Example Company`, 12, bold);
      draw("Placeholder bullet describing work done and the result it had.", 11);
      y -= 8;
    }
  }
  return doc.save();
}

const existing = new Map<string, string>();
for (let page = 1; ; page++) {
  const { data, error } = await supabase.auth.admin.listUsers({ page, perPage: 1000 });
  if (error) throw error;
  for (const u of data.users) if (u.email) existing.set(u.email.toLowerCase(), u.id);
  if (data.users.length < 1000) break;
}

let count = 0;
for (const s of seeds) {
  const email = `seed.${s.email}@mail.mcgill.ca`;
  let id = existing.get(email);
  if (!id) {
    const { data, error } = await supabase.auth.admin.createUser({ email, email_confirm: true });
    if (error) throw new Error(`createUser ${email}: ${error.message}`);
    id = data.user.id;
  }

  const { error: upErr } = await supabase.storage
    .from(CV_BUCKET)
    .upload(cvPath(id), await makeCv(s), { contentType: "application/pdf", upsert: true });
  if (upErr) throw new Error(`upload ${email}: ${upErr.message}`);

  const { error: rowErr } = await supabase
    .from("profiles")
    .upsert({ id, email, name: s.name, bio: s.bio, tracks: s.tracks, consent_at: new Date().toISOString() });
  if (rowErr) throw new Error(`profile ${email}: ${rowErr.message}`);
  count++;
}

console.log(`Seeded ${count} students.`);
