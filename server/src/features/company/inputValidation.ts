import { body, param } from "express-validator"

const newCompany =[
    body("name").trim().notEmpty().withMessage('name is required')
                     .isAlphanumeric().withMessage('first name can only contain letters')
                     .isLength({min: 3, max: 25}).withMessage('range must be between 3- 12 characters'),
  ,
    body('ownerId'),
    body('info')
]
const validate ={
    newCompany,
}