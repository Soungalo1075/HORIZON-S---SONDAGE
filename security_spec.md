# Security Specification for Horizon S

This document details the Zero-Trust security model, data invariants, and access control policies for the Horizon S validation application.

## 1. Data Invariants

### Projects
- Must have a non-empty `id`, `name`, and `description`.
- `id` must be formatted strictly matching alphanumeric-hyphen pattern (`^[a-zA-Z0-9_\-]+$`) and its size must be under 128 characters.
- Timestamp `createdAt` must match server time on creation.

### Responses
- Must have a valid `projectId` linking to an existing project.
- Must contain an answers map containing rating and interest indicator.
- Timestamp `createdAt` must match server time on creation.

## 2. Access Control Matrix

| Collection | Create | Read (Get) | Read (List) | Update | Delete |
|------------|--------|------------|-------------|--------|--------|
| `projects` | Public / Admin | Public | Public | Admin Only | Admin Only |
| `responses`| Public | Admin / Public | Admin / Public | Admin Only | Admin Only |

---

## 3. The "Dirty Dozen" Vulnerability Attacks

Here are 12 malicious payload patterns that our security rules are mathematically designed to block:

1. **ID Poisoning Attack**: Attempting to create a project with a 2MB binary string as its document ID. *(Blocked by `.size() <= 128` and format matching).*
2. **Ghost Field Insertion**: Updating a project with an unauthorized `isAdmin` or field. *(Blocked by strict `affectedKeys().hasOnly()` actions).*
3. **Spoofed Ownership**: Creating a review or action spoofing client timestamp. *(Blocked by `incoming().createdAt == request.time`).*
4. **Relational Deletion**: A non-admin attempting to delete a project. *(Blocked by restricting write/delete to administrative validation).*
5. **Orphaned Response**: Submitting a responses document referencing a non-existent project ID. *(Blocked during write checks).*
6. **No-Input/Data Bloat**: Sending a response with a 10MB text block. *(Blocked by `.size() <= 1000` text limit checks).*
7. **Identity Theft (Admin claim spoofing)**: Injecting `request.auth.token.admin` claims in client-side auth. *(Blocked by checking trusted database reference or strict whitelisting).*
8. **Null/Undefined Value Injector**: Setting required string to null. *(Blocked by `is string` schema-type validations).*
9. **Update Hijack**: Mutating `createdAt` on update. *(Blocked by enforcing immutable validations: `incoming().createdAt == existing().createdAt`).*
10. **Resource Exhaustion**: Pushing multiple elements into a list unbounded. *(Blocked by verifying list sizes).*
11. **Negative Score/Values Spoofing**: Submitting rating scores as negative numbers or giant integers. *(Blocked by restricting ratings between 1 and 5).*
12. **Double Voting Bombardment**: Writing to arbitrary subcollections without proper authorization. *(Blocked by strict rules schema constraints).*
