import { Router } from "express";
import { controller } from "./companyController.js";
const companyRouter: Router= Router();
//create company
//get company
//update company

//import employee
companyRouter.post('/create',controller.createCompany)
export{
    companyRouter
}