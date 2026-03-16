


const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const passportLocalMongoose = require("passport-local-mongoose");
// console.log("PLUGIN TYPE:", typeof passportLocalMongoose);

const userSchema = new Schema({
    email: {
        type: String,
        required: true
    }
});

userSchema.plugin(passportLocalMongoose);
// console.log(passportLocalMongoose);


module.exports = mongoose.model("User", userSchema);
