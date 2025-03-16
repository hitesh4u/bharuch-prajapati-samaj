```typescript
// Generate unique ID in format HP-{number}
async function generateUniqueId(db: PostgresJsDatabase): Promise<string> {
  const result = await db.select({ count: sql`count(*)` }).from(matrimonialProfiles);
  const count = parseInt(result[0].count as string) + 1;
  return `HP-${count}`;
}

// In your create profile endpoint
router.post("/profiles", async (req, res) => {
  try {
    const profileData = insertMatrimonialProfileSchema.parse(req.body);
    const uniqueId = await generateUniqueId(db);
    
    const [profile] = await db
      .insert(matrimonialProfiles)
      .values({
        ...profileData,
        uniqueId,
        isActive: true,
        isApproved: false,
        isRejected: false,
        isPending: true,
        isVisible: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returning();

    res.json(profile);
  } catch (error) {
    console.error("Error creating profile:", error);
    res.status(400).json({ error: "Failed to create profile" });
  }
});
```
