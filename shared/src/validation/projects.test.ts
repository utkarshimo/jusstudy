import { describe, expect, test } from "bun:test"
import { NewProjectRequestSchema, projectSchema, UpdateProjectRequestSchema } from "./projects"

const validProject = {
	id: "00000000-0000-4000-8000-000000000000",
	createdAt: new Date(),
	name: "Project",
	description: null,
	demoLink: null,
	repository: "https://example.com/repository",
	readmeLink: null,
	banner: null,
	category: "CAD",
	totalTime: 0,
	creatorId: "creator"
}

const nonWebUrls = [
	"javascript:alert(1)",
	"data:text/html,<script>alert(1)</script>",
	"ftp://example.com/file",
	"file:///etc/passwd"
]

describe("project URL validation", () => {
	for (const field of ["demoLink", "repository", "readmeLink", "banner"]) {
		test(`${field} only accepts HTTP(S) URLs`, () => {
			for (const url of ["http://example.com", "https://example.com"]) {
				expect(projectSchema.safeParse({ ...validProject, [field]: url }).success).toBe(true)
			}

			for (const url of nonWebUrls) {
				expect(projectSchema.safeParse({ ...validProject, [field]: url }).success).toBe(false)
			}
		})
	}

	test("create and update requests reject non-web demo and repository URLs", () => {
		for (const url of nonWebUrls) {
			expect(NewProjectRequestSchema.safeParse({
				name: "Project",
				description: null,
				category: "CAD",
				repository: url,
				demoLink: "https://example.com"
			}).success).toBe(false)
			expect(NewProjectRequestSchema.safeParse({
				name: "Project",
				description: null,
				category: "CAD",
				repository: "https://example.com",
				demoLink: url
			}).success).toBe(false)
			expect(UpdateProjectRequestSchema.safeParse({ demoLink: url }).success).toBe(false)
			expect(UpdateProjectRequestSchema.safeParse({ repository: url }).success).toBe(false)
		}
	})
})
