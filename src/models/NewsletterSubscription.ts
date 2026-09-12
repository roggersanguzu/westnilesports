import {Schema,model,models} from "mongoose";
const schema=new Schema({email:{type:String,required:true,unique:true,lowercase:true},status:{type:String,enum:["SUBSCRIBED","UNSUBSCRIBED"],default:"SUBSCRIBED"},consentedAt:{type:Date,required:true},revision:{type:Number,default:0},changes:[{actor:Schema.Types.ObjectId,at:Date,before:Schema.Types.Mixed,after:Schema.Types.Mixed}]},{timestamps:true});
export const NewsletterSubscription=models.NewsletterSubscription||model("NewsletterSubscription",schema);
