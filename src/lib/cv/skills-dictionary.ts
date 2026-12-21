// Canonical software/IT skills and the spellings people use for them.
// Used to find skills in job descriptions and resume bullets, and to align
// vocabulary ("ReactJS" in your bullet -> "React.js" if that's what the JD says).

export interface SkillEntry {
  name: string;
  aliases: string[];
}

const ENTRIES: SkillEntry[] = [
  // Languages
  { name: "JavaScript", aliases: ["javascript", "js", "es6", "ecmascript"] },
  { name: "TypeScript", aliases: ["typescript", "ts"] },
  { name: "Python", aliases: ["python", "python3"] },
  { name: "Java", aliases: ["java"] },
  { name: "Kotlin", aliases: ["kotlin"] },
  { name: "Go", aliases: ["golang", "go lang"] },
  { name: "Rust", aliases: ["rust"] },
  { name: "C#", aliases: ["c#", "csharp", "c sharp"] },
  { name: "C++", aliases: ["c++", "cpp"] },
  { name: "Ruby", aliases: ["ruby"] },
  { name: "PHP", aliases: ["php"] },
  { name: "Swift", aliases: ["swift"] },
  { name: "Scala", aliases: ["scala"] },
  { name: "SQL", aliases: ["sql"] },
  { name: "HTML", aliases: ["html", "html5"] },
  { name: "CSS", aliases: ["css", "css3"] },
  { name: "Sass", aliases: ["sass", "scss"] },
  { name: "Bash", aliases: ["bash", "shell scripting"] },

  // Frontend
  { name: "React", aliases: ["react", "react.js", "reactjs"] },
  { name: "Next.js", aliases: ["next.js", "nextjs", "next js"] },
  { name: "Angular", aliases: ["angular", "angularjs", "angular.js"] },
  { name: "Vue.js", aliases: ["vue", "vue.js", "vuejs"] },
  { name: "Svelte", aliases: ["svelte", "sveltekit"] },
  { name: "Redux", aliases: ["redux", "redux toolkit", "rtk"] },
  { name: "Tailwind CSS", aliases: ["tailwind", "tailwind css", "tailwindcss"] },
  { name: "React Native", aliases: ["react native", "react-native"] },
  { name: "Webpack", aliases: ["webpack"] },
  { name: "Vite", aliases: ["vite"] },
  { name: "Storybook", aliases: ["storybook"] },
  { name: "Accessibility", aliases: ["accessibility", "a11y", "wcag"] },
  { name: "Web Performance", aliases: ["web performance", "core web vitals", "lighthouse"] },

  // Backend
  { name: "Node.js", aliases: ["node", "node.js", "nodejs"] },
  { name: "Express", aliases: ["express", "express.js", "expressjs"] },
  { name: "NestJS", aliases: ["nestjs", "nest.js"] },
  { name: "Django", aliases: ["django"] },
  { name: "Flask", aliases: ["flask"] },
  { name: "FastAPI", aliases: ["fastapi"] },
  { name: "Spring Boot", aliases: ["spring boot", "springboot", "spring"] },
  { name: ".NET", aliases: [".net", "dotnet", "asp.net"] },
  { name: "GraphQL", aliases: ["graphql"] },
  { name: "REST APIs", aliases: ["rest", "rest api", "rest apis", "restful", "restful apis"] },
  { name: "gRPC", aliases: ["grpc"] },
  { name: "Microservices", aliases: ["microservices", "microservice"] },
  { name: "WebSockets", aliases: ["websockets", "websocket", "socket.io"] },

  // Data
  { name: "PostgreSQL", aliases: ["postgresql", "postgres"] },
  { name: "MySQL", aliases: ["mysql"] },
  { name: "MongoDB", aliases: ["mongodb", "mongo"] },
  { name: "Redis", aliases: ["redis"] },
  { name: "Elasticsearch", aliases: ["elasticsearch", "elastic search", "opensearch"] },
  { name: "Kafka", aliases: ["kafka", "apache kafka"] },
  { name: "RabbitMQ", aliases: ["rabbitmq"] },
  { name: "DynamoDB", aliases: ["dynamodb"] },
  { name: "Prisma", aliases: ["prisma"] },
  { name: "Spark", aliases: ["spark", "apache spark", "pyspark"] },
  { name: "Pandas", aliases: ["pandas"] },
  { name: "Machine Learning", aliases: ["machine learning", "ml"] },
  { name: "LLMs", aliases: ["llm", "llms", "large language models", "generative ai", "genai"] },

  // Cloud and DevOps
  { name: "AWS", aliases: ["aws", "amazon web services"] },
  { name: "GCP", aliases: ["gcp", "google cloud", "google cloud platform"] },
  { name: "Azure", aliases: ["azure", "microsoft azure"] },
  { name: "Docker", aliases: ["docker"] },
  { name: "Kubernetes", aliases: ["kubernetes", "k8s", "eks", "gke", "aks"] },
  { name: "Terraform", aliases: ["terraform"] },
  { name: "CI/CD", aliases: ["ci/cd", "ci cd", "continuous integration", "continuous delivery", "continuous deployment"] },
  { name: "GitHub Actions", aliases: ["github actions"] },
  { name: "Jenkins", aliases: ["jenkins"] },
  { name: "Linux", aliases: ["linux", "unix"] },
  { name: "Git", aliases: ["git"] },
  { name: "Observability", aliases: ["observability", "monitoring", "grafana", "prometheus", "datadog"] },

  // Testing and practice
  { name: "Jest", aliases: ["jest"] },
  { name: "Vitest", aliases: ["vitest"] },
  { name: "React Testing Library", aliases: ["react testing library", "testing library", "rtl"] },
  { name: "Cypress", aliases: ["cypress"] },
  { name: "Playwright", aliases: ["playwright"] },
  { name: "Unit Testing", aliases: ["unit testing", "unit tests", "unit test", "tdd", "test-driven development"] },
  { name: "System Design", aliases: ["system design", "distributed systems", "scalable systems"] },
  { name: "Agile", aliases: ["agile", "scrum"] },
  { name: "Mentoring", aliases: ["mentoring", "mentored", "mentor", "mentorship", "coaching"] },
  { name: "Figma", aliases: ["figma"] },
];

// Aliases that are also everyday words ("go", "rest", "swift"): only count them
// when written in this exact technical form.
const AMBIGUOUS: Record<string, string> = {
  go: "Go",
  rust: "Rust",
  swift: "Swift",
  spring: "Spring",
  express: "Express",
  rest: "REST",
  ml: "ML",
  rtl: "RTL",
  ts: "TS",
  js: "JS",
  spark: "Spark",
  vite: "Vite",
  prisma: "Prisma",
  git: "Git",
};

export const SKILLS: readonly SkillEntry[] = ENTRIES;

const BY_NAME = new Map(ENTRIES.map((e) => [e.name.toLowerCase(), e]));

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Word boundaries that also work for names like "C++", ".NET" and "Node.js".
function aliasPattern(alias: string): string {
  return `(?<![A-Za-z0-9+#.])${escapeRegExp(alias)}(?![A-Za-z0-9+#]|\\.[A-Za-z0-9])`;
}

interface CompiledAlias {
  skill: string;
  alias: string;
  re: RegExp;
}

// Longest aliases first so "React Native" wins over "React".
const COMPILED: CompiledAlias[] = ENTRIES.flatMap((e) =>
  [e.name.toLowerCase(), ...e.aliases]
    .filter((a, i, all) => all.indexOf(a) === i)
    .map((alias) => ({
      skill: e.name,
      alias,
      re: AMBIGUOUS[alias]
        ? new RegExp(aliasPattern(AMBIGUOUS[alias]), "g")
        : new RegExp(aliasPattern(alias), "gi"),
    })),
).sort((a, b) => b.alias.length - a.alias.length);

export interface SkillMention {
  skill: string;
  /** The text as written. */
  text: string;
  index: number;
}

/** Find every skill mentioned in a piece of text, without overlaps. */
export function findSkillMentions(text: string): SkillMention[] {
  const taken: [number, number][] = [];
  const found: SkillMention[] = [];
  for (const { skill, re } of COMPILED) {
    re.lastIndex = 0;
    for (const m of text.matchAll(re)) {
      const start = m.index!;
      const end = start + m[0].length;
      if (taken.some(([s, e]) => start < e && end > s)) continue;
      taken.push([start, end]);
      found.push({ skill, text: m[0], index: start });
    }
  }
  return found.sort((a, b) => a.index - b.index);
}

/** Canonical skill names in the text, de-duplicated, in order of first mention. */
export function extractSkills(text: string): string[] {
  return [...new Set(findSkillMentions(text).map((m) => m.skill))];
}

/** Canonical name for a free-text skill, or the trimmed input if it isn't in the dictionary. */
export function canonicalSkill(name: string): string {
  const trimmed = name.trim();
  const direct = BY_NAME.get(trimmed.toLowerCase());
  if (direct) return direct.name;
  const mention = findSkillMentions(trimmed).find((m) => m.text.length === trimmed.length);
  return mention?.skill ?? trimmed;
}

export function sameSkill(a: string, b: string): boolean {
  return canonicalSkill(a).toLowerCase() === canonicalSkill(b).toLowerCase();
}
