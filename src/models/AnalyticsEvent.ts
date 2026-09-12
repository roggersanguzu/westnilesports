import {Schema,model,models} from "mongoose";
const schema=new Schema({eventId:{type:String,required:true,unique:true},path:{type:String,required:true,index:true},user:{type:Schema.Types.ObjectId,ref:"User"},occurredAt:{type:Date,default:Date.now,index:true}},{timestamps:true});
export const AnalyticsEvent=models.AnalyticsEvent||model("AnalyticsEvent",schema);
