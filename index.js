import express from "express";
import xlsx from "xlsx";
import fs from "fs";
import path from "path";

const app = express();

app.use(express.json());
app.use(express.urlencoded({
    extended: true
}));
app.use(express.static("public/"));

const __dirname = import.meta.dirname;
const filePath = path.join(__dirname, 'public/user.xlsx');
const sheet = "User";


xlsx.set_fs(fs);

app.post("/api/v1/xl", (req, res) => {

    const { firstName, lastName, email, mobile, address1, address2, jobTitle } = req.body;

    const user = [
        {
            firstName: firstName,
            lastName: lastName,
            email: email,
            mobile: mobile,
            address1: address1,
            address2: address2,
            jobTitle: jobTitle
        }
    ]


    // <--------------- create xl sheet initial ---------------->



    if (!fs.existsSync(filePath)) {

        const worksheet = xlsx.utils.json_to_sheet(user);

        const workbook = xlsx.utils.book_new();

        xlsx.utils.book_append_sheet(workbook, worksheet, "User");


        try {

            xlsx.writeFile(workbook, "public/user.xlsx");
            res.send("Created SuccessFul!");

        } catch (error) {
            console.log(error);

        }

    } else {

        // <------------- Insert xl data -------------->


        try {


            const workbook = xlsx.readFile(filePath, { bookVBA: true });

            const rows = xlsx.utils.sheet_to_json(workbook.Sheets[sheet]);

            const email = rows.find(v => v.email === user[0].email);

            if (email) return res.send("User already registerd..")




            const worksheet = workbook.Sheets[sheet];

            xlsx.utils.sheet_add_json(worksheet, user, {
                skipHeader: true,
                origin: -1
            })


            xlsx.writeFile(workbook, filePath, { bookType: "xlsx", bookVBA: true });

            res.send("Submited SuccessFul!");



        } catch (error) {
            console.log(error);

        }

    }



});


app.get("/api/v1/xl/users", (req, res) => {


    //      <------- search xl Sheet ---------->


    try {


        const workbook = xlsx.readFile(filePath, { bookVBA: true });
        const rows = xlsx.utils.sheet_to_json(workbook.Sheets[sheet]);

        res.send(rows);

    } catch (error) {

        console.log(error);

    }

});


app.get("/api/v1/xl/searchUser", (req, res) => {


    //      <------- search xl Sheet one data ---------->


    try {


        const workbook = xlsx.readFile(filePath, { bookVBA: true });
        const rows = xlsx.utils.sheet_to_json(workbook.Sheets[sheet]);

        rows.find(v => {


            if (v.email == req.query.text) {

               

             res.json({
                    status: true,
                    user: v

                });

            
                

            } else {

               

                res.json({
                    status: false
                });
            }



        });



    } catch (error) {

        console.log(error);

    }

});







app.listen(3000, (error) => {
    if (error) {
        console.log(error);

    }

    console.log("Server listen...");

})