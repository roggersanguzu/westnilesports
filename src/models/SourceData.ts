import {Schema,model,models} from "mongoose";
const schema=new Schema({key:{type:String,required:true,unique:true},payload:{type:Schema.Types.Mixed,required:true},fetchedAt:{type:Date,required:true},editorialOverride:{type:Boolean,default:false},revision:{type:Number,default:0},changes:[{actor:Schema.Types.ObjectId,at:Date,before:Schema.Types.Mixed,after:Schema.Types.Mixed}]},{timestamps:true});
export const SourceData=models.SourceData||model("SourceData",schema);
