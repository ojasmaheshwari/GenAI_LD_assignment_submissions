export const universityInformation = [
  { topic: "attendance", information: "Students must maintain a minimum attendance of 75%." },
  { topic: "examination", information: "End-term examinations begin on December 15." },
  { topic: "fees", information: "The semester fee payment deadline is December 5." },
  { topic: "library", information: "The library is open from 8 AM to 10 PM." },
  { topic: "assignments", information: "Late submissions carry a penalty of 10% per day." },
  {
    topic: "scholarship",
    information: "Students with a CGPA above 9 are eligible to apply for a merit scholarship.",
  },
];

const TOPIC_ALIASES = {
  exam: "examination",
  exams: "examination",
  examinations: "examination",
  "end-term": "examination",
  fee: "fees",
  tuition: "fees",
  payment: "fees",
  assignment: "assignments",
  homework: "assignments",
  "late submission": "assignments",
  "late submissions": "assignments",
  scholarships: "scholarship",
  "merit scholarship": "scholarship",
  books: "library",
};

/**
 * Look up a university policy by normalized topic name or common alias.
 */
export function lookupUniversityInformation(rawTopic) {
  if (typeof rawTopic !== "string" || !rawTopic.trim()) {
    return {
      found: false,
      topic: "",
      message: "No valid topic was provided.",
      availableTopics: universityInformation.map((entry) => entry.topic),
    };
  }

  const normalized = rawTopic.trim().toLowerCase().replace(/\s+/g, " ");
  const resolvedTopic = TOPIC_ALIASES[normalized] || normalized;

  const exactMatch = universityInformation.find(
    (entry) => entry.topic.toLowerCase() === resolvedTopic
  );

  if (exactMatch) {
    return {
      found: true,
      topic: exactMatch.topic,
      information: exactMatch.information,
    };
  }

  // Fallback substring match on canonical topic names (e.g., "library hours" -> "library")
  const partialMatch = universityInformation.find((entry) =>
    resolvedTopic.includes(entry.topic.toLowerCase())
  );

  if (partialMatch) {
    return {
      found: true,
      topic: partialMatch.topic,
      information: partialMatch.information,
    };
  }

  return {
    found: false,
    topic: normalized,
    message: `No university policy found for topic "${normalized}".`,
    availableTopics: universityInformation.map((entry) => entry.topic),
  };
}
