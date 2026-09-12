import {z} from "zod";
export const activityKinds=["FOLLOWING","HOT_TAKE","PREDICTION","REFEREE","VOICE"] as const;
export const notebookDefaults={teams:[] as string[],take:"",stance:"Invest in youth",match:"",home:"",away:"",referee:"",rating:"3",notes:""};
export const activitySchema=z.discriminatedUnion("kind",[
  z.object({kind:z.literal("FOLLOWING"),data:z.object({teams:z.array(z.string().trim().min(2).max(100)).max(50).transform(values=>[...new Set(values)])})}),
  z.object({kind:z.literal("HOT_TAKE"),data:z.object({stance:z.string().trim().min(2).max(120),take:z.string().trim().min(20).max(2000)})}),
  z.object({kind:z.literal("PREDICTION"),data:z.object({match:z.string().trim().min(3).max(160),home:z.number().int().min(0).max(99),away:z.number().int().min(0).max(99)})}),
  z.object({kind:z.literal("REFEREE"),data:z.object({referee:z.string().trim().min(3).max(160),rating:z.number().int().min(1).max(5),notes:z.string().trim().min(10).max(1500)})}),
  z.object({kind:z.literal("VOICE"),data:z.object({caption:z.string().trim().max(500),duration:z.number().positive().max(11),bytes:z.number().int().positive().max(2*1024*1024)})}),
]);
export const requestIdSchema=z.uuid();
