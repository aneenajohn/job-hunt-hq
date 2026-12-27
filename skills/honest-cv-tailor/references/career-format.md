# career.json format

One JSON object with six keys. Only `profile.name` and at least one role or project are required. `validate --fix` fills in ids and empty lists.

```json
{
  "profile": {
    "name": "Your Name",
    "headline": "Backend Engineer · Go, Kubernetes",
    "email": "you@example.com",
    "phone": "+91 90000 00000",
    "location": "Hyderabad, India",
    "links": ["github.com/you", "linkedin.com/in/you"]
  },
  "roles": [
    {
      "id": "role-1",
      "employer": "Company Name",
      "title": "Senior Software Engineer",
      "location": "Hyderabad",
      "start": "2022-01",
      "bullets": [
        { "id": "b-1", "text": "Built Go services on Kubernetes handling 5k requests per second." },
        "A bullet can also be a plain string; validate --fix gives it an id."
      ]
    }
  ],
  "projects": [
    { "id": "project-1", "name": "Side Project", "url": "github.com/you/side-project", "bullets": ["What it is and what you used."] }
  ],
  "skills": [
    { "id": "skill-1", "name": "Go", "lastUsed": "2026" },
    "Terraform"
  ],
  "education": [
    { "id": "edu-1", "institution": "University Name", "degree": "B.E. Computer Science", "start": "2015", "end": "2019" }
  ],
  "certifications": [
    { "id": "cert-1", "name": "Certification Name", "issuer": "Issuer", "date": "2024-08" }
  ]
}
```

## Rules

- **Dates** are `YYYY` or `YYYY-MM`. Leave out `end` for a current role.
- **Ids** must be unique across the whole file. Rewrites refer to bullets by id, so don't renumber ids between runs.
- **Bullets** are facts, written once. Put the real number in a bullet only if it is true: the guard keeps numbers exactly as written.
- **Skills** are the only skills the resume can list. A JD skill that isn't here or in a bullet is reported as a gap.
- **lastUsed** decides which skills come first when there's no room for all of them.
- Order doesn't matter. Roles are sorted by date, and bullets are chosen by how relevant they are to the JD.
