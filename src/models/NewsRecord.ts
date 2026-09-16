import {Schema,model,models} from "mongoose";
const schema=new Schema({
  externalId:{type:String,required:true,unique:true},source:{type:String,required:true},sport:{type:String,required:true,index:true},
  title:{type:String,required:true},excerpt:{type:String,default:""},content:[String],url:{type:String,required:true},
  image:{type:String,default:""},
  publishedAt:{type:Date,index:true},
  category:{type:String,enum:["news","breaking","analysis","opinion","transfers","grassroots"],default:"news",index:true},
  format:{type:String,enum:["REPORT","GUIDE","OPINION"],default:"REPORT"},
  status:{type:String,enum:["PUBLISHED","DRAFT","ARCHIVED"],default:"PUBLISHED",index:true},
  editorialOverride:{type:Boolean,default:false},revision:{type:Number,default:0},
  views:{type:Number,default:0},updatedBy:{type:Schema.Types.ObjectId,ref:"User"},
  changes:[{actor:{type:Schema.Types.ObjectId,ref:"User"},at:Date,before:Schema.Types.Mixed,after:Schema.Types.Mixed}],
},{timestamps:true});
schema.index({title:"text",excerpt:"text"});
export const NewsRecord=models.NewsRecord||model("NewsRecord",schema);
