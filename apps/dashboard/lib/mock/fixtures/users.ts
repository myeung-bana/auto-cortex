import type { User } from "@autocore/utils"

export const USERS: User[] = [
  {
    id: "user-demo-owner",
    businessSpaceId: "demo-motors",
    role: "BUSINESS_OWNER",
    displayName: "David Chen",
    email: "david@demomotors.test",
    isActive: true,
    createdAt: "2025-11-01T10:00:00Z",
  },
  {
    id: "user-demo-staff",
    businessSpaceId: "demo-motors",
    role: "USER",
    displayName: "Sarah Mitchell",
    email: "sarah@demomotors.test",
    isActive: true,
    createdAt: "2025-11-15T09:00:00Z",
  },
  {
    id: "user-demo-staff-2",
    businessSpaceId: "demo-motors",
    role: "USER",
    displayName: "James Park",
    email: "james@demomotors.test",
    isActive: true,
    createdAt: "2025-12-01T11:00:00Z",
  },
  {
    id: "user-prestige-owner",
    businessSpaceId: "prestige-rentals",
    role: "BUSINESS_OWNER",
    displayName: "Elena Rodriguez",
    email: "elena@prestigerentals.test",
    isActive: true,
    createdAt: "2025-09-15T08:00:00Z",
  },
  {
    id: "user-prestige-staff",
    businessSpaceId: "prestige-rentals",
    role: "USER",
    displayName: "Marcus Webb",
    email: "marcus@prestigerentals.test",
    isActive: true,
    createdAt: "2025-10-01T14:00:00Z",
  },
]

export const MOCK_LOGIN_OPTIONS = [
  {
    id: "user-demo-owner",
    label: "David Chen — Demo Motors (Owner)",
  },
  {
    id: "user-demo-staff",
    label: "Sarah Mitchell — Demo Motors (Staff)",
  },
  {
    id: "user-prestige-owner",
    label: "Elena Rodriguez — Prestige Rentals (Owner)",
  },
  {
    id: "user-prestige-staff",
    label: "Marcus Webb — Prestige Rentals (Staff)",
  },
]
