import { createClient } from "@supabase/supabase-js";
import bcrypt from "bcryptjs";
import fs from "node:fs";
import path from "node:path";

function loadEnvLocal() {
  const envPath = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, "utf-8").split(/\r?\n/)) {
    const match = line.match(/^([^#=]+)=(.*)$/);
    if (match && !process.env[match[1].trim()]) {
      process.env[match[1].trim()] = match[2].trim();
    }
  }
}

loadEnvLocal();

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
}

const sb = createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const FEMALE_NAMES = [
  "Abinaya Sundaram",
  "Aishwarya Natarajan",
  "Anitha Balasubramanian",
  "Deepika Krishnamurthy",
  "Dhanya Venkataraman",
  "Gayathri Rajagopal",
  "Harini Senthilkumar",
  "Janani Murugan",
  "Kaviya Muthukumar",
  "Keerthana Selvam",
  "Lavanya Subramanian",
  "Madhumitha Chandrasekar",
  "Nandhini Shanmugam",
  "Nivedha Narayanan",
  "Pavithra Arumugam",
  "Priyadharshini Ganesan",
  "Ramya Palanisamy",
  "Sandhya Ramasamy",
  "Swathi Karthikeyan",
  "Vaishnavi Thirumalai",
];

const MALE_NAMES = [
  "Aravindh Subramanian",
  "Ashwin Rajendran",
  "Bharathwaj Krishnan",
  "Dinesh Kumaravel",
  "Gautham Narayanan",
  "Gokulakrishnan Senthil",
  "Harishankar Venkat",
  "Jagadeeshwaran Mani",
  "Karthikeyan Balasubramanian",
  "Kishorekumar Selvaraj",
  "Lokeshwaran Muthu",
  "Madhavan Ramamurthy",
  "Manikandan Palani",
  "Nagarajan Shanmugam",
  "Naveenkumar Arumugam",
  "Pradeep Chandran",
  "Praveenraj Ganesan",
  "Raghavan Srinivasan",
  "Rajeshwaran Murugesan",
  "Santhoshkumar Natarajan",
  "Saravanan Thangavel",
  "Sathishkumar Veerappan",
  "Senthilnathan Perumal",
  "Shyam Sundar",
  "Sriram Padmanabhan",
  "Sudharsan Kandasamy",
  "Surya Prakash",
  "Thamizhvanan Elango",
  "Vigneshwar Rajagopal",
  "Yuvaraj Karunanidhi",
];

const CASTES = [
  ["Brahmin", "Iyer"],
  ["Brahmin", "Iyengar"],
  ["Mudaliar", "Thondaimandala"],
  ["Chettiar", "Nagarathar"],
  ["Gounder", "Kongu Vellalar"],
  ["Nadar", "Gramani"],
  ["Pillai", "Saiva Vellalar"],
  ["Vanniyar", "Padayachi"],
  ["Thevar", "Kallar"],
  ["Naidu", "Balija"],
];

const CITIES = [
  "Chennai",
  "Coimbatore",
  "Madurai",
  "Trichy",
  "Salem",
  "Tirunelveli",
  "Thanjavur",
  "Erode",
  "Vellore",
  "Puducherry",
];

const EDUCATIONS = [
  "B.E. Computer Science, Anna University",
  "M.Tech Information Technology, CEG Guindy",
  "MBA Finance, PSG Institute of Management",
  "B.Tech ECE, NIT Trichy",
  "M.Sc. Data Science, Bharathiar University",
  "Chartered Accountant (CA), ICAI",
  "MBBS, Madras Medical College",
  "B.Arch, Thiagarajar College of Engineering",
  "M.Com, Loyola College Chennai",
  "B.Tech Mechanical, SASTRA University",
];

const OCCUPATIONS = [
  "Senior Software Engineer",
  "Product Manager",
  "Financial Analyst",
  "Civil & Structural Consultant",
  "Resident Medical Officer",
  "Chartered Accountant",
  "Assistant Professor",
  "Business Operations Lead",
  "Data Scientist",
  "Architect",
];

const MARITAL = ["Never married", "Never married", "Never married", "Divorced", "Widowed"];

async function main() {
  const passwordHash = await bcrypt.hash("Demo@123", 10);
  const rows = [];

  for (let i = 0; i < 20; i++) {
    const [caste, subcaste] = CASTES[i % CASTES.length];
    const city = CITIES[i % CITIES.length];
    const year = 1995 + (i % 7); // 1995..2001 (all >= 24 yrs)
    const month = String((i % 12) + 1).padStart(2, "0");
    const day = String(((i * 3) % 27) + 1).padStart(2, "0");
    const phone = `98410${String(10001 + i)}`;
    rows.push({
      email: `tamil.bride.${i + 1}@newlifematrimony.test`,
      phone,
      whatsapp: phone,
      password_hash: passwordHash,
      full_name: FEMALE_NAMES[i],
      gender: "Female",
      dob: `${year}-${month}-${day}`,
      marital_status: MARITAL[i % MARITAL.length],
      region: city === "Puducherry" ? "Pondicherry" : "Tamil Nadu",
      religion: i === 17 ? "Christian" : i === 18 ? "Muslim" : "Hindu",
      caste: i === 17 ? "Nadar" : i === 18 ? "Rowther" : caste,
      subcaste: i >= 17 ? "" : subcaste,
      education: EDUCATIONS[i % EDUCATIONS.length],
      occupation: `${OCCUPATIONS[i % OCCUPATIONS.length]}, ${city}`,
      description: `Raised in a warm Tamil family based in ${city}. Values mutual respect, family traditions, and a balanced modern outlook.`,
      photo_url: "",
      approval_status: "approved",
      is_active: true,
    });
  }

  for (let i = 0; i < 30; i++) {
    const [caste, subcaste] = CASTES[i % CASTES.length];
    const city = CITIES[i % CITIES.length];
    const year = 1991 + (i % 8); // 1991..1998 (all >= 27 yrs)
    const month = String((i % 12) + 1).padStart(2, "0");
    const day = String(((i * 5) % 27) + 1).padStart(2, "0");
    const phone = `98420${String(20001 + i)}`;
    rows.push({
      email: `tamil.groom.${i + 1}@newlifematrimony.test`,
      phone,
      whatsapp: phone,
      password_hash: passwordHash,
      full_name: MALE_NAMES[i],
      gender: "Male",
      dob: `${year}-${month}-${day}`,
      marital_status: MARITAL[i % MARITAL.length],
      region: city === "Puducherry" ? "Pondicherry" : "Tamil Nadu",
      religion: i === 27 ? "Christian" : i === 28 ? "Muslim" : "Hindu",
      caste: i === 27 ? "Nadar" : i === 28 ? "Labbai" : caste,
      subcaste: i >= 27 ? "" : subcaste,
      education: EDUCATIONS[(i + 3) % EDUCATIONS.length],
      occupation: `${OCCUPATIONS[(i + 2) % OCCUPATIONS.length]}, ${city}`,
      description: `Well-settled Tamil professional working in ${city}. Looking for an understanding, family-oriented life partner.`,
      photo_url: "",
      approval_status: "approved",
      is_active: true,
    });
  }

  const { error } = await sb
    .from("profiles")
    .upsert(rows, { onConflict: "email" });

  if (error) {
    throw new Error(error.message);
  }

  const { count } = await sb
    .from("profiles")
    .select("id", { count: "exact", head: true })
    .is("deleted_at", null);

  console.log(
    JSON.stringify({
      ok: true,
      insertedOrUpdated: rows.length,
      femaleCount: 20,
      maleCount: 30,
      totalActiveCustomers: count,
    })
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
