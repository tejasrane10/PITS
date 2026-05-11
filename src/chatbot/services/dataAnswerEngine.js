import { disasterData } from "../data/sel";

/* =========================
   HELPERS
========================= */

function reply(text, suggestions) {
  return {
    text,
    suggestions
  };
}

function isMarathi(text) {
  return /[\u0900-\u097F]/.test(text);
}

function findWard(text) {
  const wards = [
    "Kalwa",
    "Mumbra",
    "Diva",
    "Wagle",
    "Naupada",
    "Uthalsar",
    "Vartak Nagar",
    "Majivade-Manpada",
    "Lokmanya-Sawarkar Nagar"
  ];

  return wards.find(w =>
    text.toLowerCase().includes(w.toLowerCase())
  );
}

/* =========================
   MARATHI INTENTS
========================= */

const MARATHI_INTENTS = {
  hospital: ["रुग्णालय", "दवाखाना"],
  fire: ["अग्निशमन", "फायर"],
  police: ["पोलीस"],
  ngo: ["एनजीओ", "स्वयंसेवी"],
  shelter: ["निवारा", "आश्रय"]
};

/* =========================
   RESOURCE HANDLER
========================= */

function answerResourceQuestions(question, language) {
  const q = question.toLowerCase();
  const ward = findWard(q);
  const marathi = isMarathi(question) || language === "mr";

  const needsWard =
    q.includes("hospital") ||
    q.includes("police") ||
    q.includes("fire") ||
    q.includes("shelter") ||
    q.includes("ngo") ||
    Object.values(MARATHI_INTENTS).flat().some(k => q.includes(k));

  if (needsWard && !ward) {
    return reply(
      marathi
        ? "कृपया तुमचा विभाग निवडा."
        : "Please select your ward.",
      [
        "Kalwa",
        "Mumbra",
        "Diva",
        "Wagle",
        "Naupada",
        "Uthalsar"
      ]
    );
  }

  if (!ward) return null;

  const wardData = disasterData.resources.by_ward[ward];
  if (!wardData) {
    return reply(
      marathi
        ? `${ward} साठी माहिती उपलब्ध नाही.`
        : `No resource data available for ${ward}.`
    );
  }

  // HOSPITAL
  if (
    q.includes("hospital") ||
    MARATHI_INTENTS.hospital.some(k => q.includes(k))
  ) {
    const h = wardData.emergency_contacts.hospital;
    return reply(
      marathi
        ? `${ward} मधील रुग्णालय: ${h.name}. पत्ता: ${h.address}. आपत्कालीन क्रमांक: ${h.emergency}.`
        : `Hospital in ${ward}: ${h.name}. Address: ${h.address}. Emergency: ${h.emergency}.`
    );
  }

  // FIRE
  if (
    q.includes("fire") ||
    MARATHI_INTENTS.fire.some(k => q.includes(k))
  ) {
    const f = wardData.emergency_contacts.fire_station;
    return reply(
      marathi
        ? `${ward} अग्निशमन केंद्र: ${f.name}. संपर्क: ${f.contact}.`
        : `Fire station in ${ward}: ${f.name}. Contact: ${f.contact}.`
    );
  }

  // POLICE
  if (
    q.includes("police") ||
    MARATHI_INTENTS.police.some(k => q.includes(k))
  ) {
    const p = wardData.emergency_contacts.police_station;
    return reply(
      marathi
        ? `${ward} पोलीस ठाणे: ${p.name}. संपर्क: ${p.contact}.`
        : `Police station in ${ward}: ${p.name}. Contact: ${p.contact}.`
    );
  }

  // NGO
  if (
    q.includes("ngo") ||
    MARATHI_INTENTS.ngo.some(k => q.includes(k))
  ) {
    const ngos = wardData.emergency_contacts.ngos || [];
    return reply(
      ngos.length
        ? ngos
          .map(n =>
            marathi
              ? `${n.name} (संपर्क: ${n.contact})`
              : `${n.name} (${n.contact})`
          )
          .join(" | ")
        : marathi
          ? "स्वयंसेवी संस्था उपलब्ध नाहीत."
          : "No NGOs available."
    );
  }

  // SHELTER
  if (
    q.includes("shelter") ||
    MARATHI_INTENTS.shelter.some(k => q.includes(k))
  ) {
    const shelters = wardData.infrastructure.shelters || [];
    return reply(
      shelters
        .map(s =>
          marathi
            ? `${s.name} (क्षमता: ${s.capacity})`
            : `${s.name} (Capacity: ${s.capacity})`
        )
        .join(" | ")
    );
  }

  return null;
}

/* =========================
   MAIN ENGINE
========================= */

export function answerFromData(question, language = "en") {
  const q = question.toLowerCase();

  // 1️⃣ Resource questions
  const resourceAnswer = answerResourceQuestions(question, language);
  if (resourceAnswer) return resourceAnswer;

  // 2️⃣ Floods
  if (q.includes("flood")) {
    if (q.includes("2021")) {
      const y = disasterData.floods.yearly_summaries[2021];
      return reply(
        `In 2021, floods caused ${y.deaths} deaths and affected ${y.affected_people} people in Thane.`
      );
    }

    return reply(
      "Floods are a major risk in Thane, especially in wards like Majivade-Manpada, Diva, and Naupada."
    );
  }

  // 3️⃣ Ward risk
  if (q.includes("risk") || q.includes("prone")) {
    const ward = findWard(q);
    if (ward) {
      const risk = disasterData.floods.ward_risk_index[ward];
      return reply(`${ward} has a ${risk} flood risk level.`);
    }
  }

  // 4️⃣ Fallback (ALWAYS RETURNS OBJECT)
  return reply(
    language === "mr"
      ? "कृपया पूर, रुग्णालय किंवा आपत्कालीन सेवांबद्दल विचारा."
      : "Please ask about floods, hospitals, or emergency services."
  );
}
