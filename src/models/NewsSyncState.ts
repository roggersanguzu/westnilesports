import {Schema,model,models} from "mongoose";
const schema=new Schema({scope:{type:String,unique:true,required:true},checkedAt:Date,lockUntil:Date,health:[Schema.Types.Mixed]},{timestamps:true});
export const NewsSyncState=models.NewsSyncState||model("NewsSyncState",schema);
