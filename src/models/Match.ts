import { Schema, model, models } from "mongoose";
const MatchSchema = new Schema(
  {
    externalId: { type: String, index: true, sparse: true },
    sport: { type: String, required: true, index: true },
    competition: { type: String, required: true, index: true },
    season: String,
    homeTeam: { type: String, required: true },
    awayTeam: { type: String, required: true },
    homeScore: Number,
    awayScore: Number,
    status: {
      type: String,
      enum: ["SCHEDULED", "LIVE", "BREAK", "FINAL", "POSTPONED", "CANCELLED"],
      default: "SCHEDULED",
      index: true,
    },
    clock: String,
    startsAt: { type: Date, required: true, index: true },
    venue: String,
    source: {
      name: { type: String, required: true },
      url: String,
      verified: { type: Boolean, default: false },
    },
    events: [
      {
        minute: String,
        type: String,
        team: String,
        player: String,
        detail: String,
      },
    ],
  },
  { timestamps: true },
);
MatchSchema.index({ competition: 1, startsAt: -1 });
export const Match = models.Match || model("Match", MatchSchema);
