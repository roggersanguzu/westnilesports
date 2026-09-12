import {Schema,model,models} from "mongoose";
const schema=new Schema({
  user:{type:Schema.Types.ObjectId,ref:"User",required:true,index:true},
  requestId:{type:String,required:true},
  kind:{type:String,enum:["FOLLOWING","HOT_TAKE","PREDICTION","REFEREE","VOICE"],required:true,index:true},
  data:{type:Schema.Types.Mixed,required:true},
  audio:{type:Buffer,select:false},
  audioType:String,
  status:{type:String,enum:["SUBMITTED","APPROVED","REJECTED"],default:"SUBMITTED",index:true},
  adminNotes:{type:String,default:""},
  revision:{type:Number,default:0},
  changes:[{actor:{type:Schema.Types.ObjectId,ref:"User"},at:Date,before:Schema.Types.Mixed,after:Schema.Types.Mixed}],
},{timestamps:true});
schema.index({user:1,requestId:1},{unique:true});
schema.index({user:1,kind:1,createdAt:-1});
export const SupporterSubmission=models.SupporterSubmission||model("SupporterSubmission",schema);
