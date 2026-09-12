import {Schema,model,models} from "mongoose";
const schema=new Schema({user:{type:Schema.Types.ObjectId,ref:"User",required:true},slug:{type:String,required:true},active:{type:Boolean,default:true},progress:Number,awardedAt:Date},{timestamps:true});
schema.index({user:1,slug:1},{unique:true});
export const SupporterBadge=models.SupporterBadge||model("SupporterBadge",schema);
