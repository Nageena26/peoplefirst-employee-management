import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
const schema=new mongoose.Schema({name:{type:String,required:true,trim:true,maxlength:80},email:{type:String,required:true,unique:true,lowercase:true,trim:true},password:{type:String,required:true,minlength:8,select:false},role:{type:String,enum:['manager','employee'],required:true},manager:{type:mongoose.Schema.Types.ObjectId,ref:'User',default:null},department:{type:String,trim:true,default:'General'},jobTitle:{type:String,trim:true,default:'Employee'},phone:{type:String,trim:true,default:''},status:{type:String,enum:['Active','On Leave','Inactive'],default:'Active'},employeeCode:{type:String,trim:true,uppercase:true,sparse:true},joinedAt:{type:Date,default:Date.now}},{timestamps:true});
schema.pre('save',async function(next){if(!this.isModified('password'))return next();this.password=await bcrypt.hash(this.password,12);next();});
schema.methods.comparePassword=function(p){return bcrypt.compare(p,this.password);};
schema.methods.toSafeObject=function(){const o=this.toObject();delete o.password;return o;};
export default mongoose.model('User',schema);
