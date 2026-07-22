module.exports = {
  tableName: "tor",
  versionTable: "tor_versions",
  commentTable: "tor_comments",
  states: {
    DRAFT: "draft",
    SUBMITTED: "submitted",
    UNDER_REVIEW: "under_review",
    REVISION: "revision",
    APPROVED: "approved",
    REJECTED: "rejected"
  }
};
