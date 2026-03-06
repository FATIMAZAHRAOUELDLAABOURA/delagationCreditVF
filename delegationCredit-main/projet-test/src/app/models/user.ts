export class User {
  id :number;
  email :String;
  password :String;
  role :String;
  region :String;
  province :String;

   constructor(id :number,
        email: String,
        password:String,
        role:String,
        region:String, 
        province:String,
        ){

        this.id=id;
        this.email= email;
        this.password=password;
        this.role= role;
        this.region= region;
        this.province= province;
        }
}
