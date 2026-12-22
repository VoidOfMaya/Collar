import { body, param } from "express-validator"

const newAccount=[
    body('email').trim().notEmpty().withMessage('Email is a required field')
                 .isString().withMessage('Email field only accepts string type input')
                 .isEmail().withMessage('Email format is invalid')
                 .normalizeEmail(),
    body('firstName').trim().notEmpty().withMessage('first name is required')
                     .isAlpha().withMessage('first name can only contain letters')
                     .isLength({min: 3, max: 25}).withMessage('range must be between 3- 12 characters'),
    body('lastName').trim().notEmpty().withMessage('last name is required')
                     .isAlpha().withMessage('last name can only contain letters')
                     .isLength({min: 3, max: 25}).withMessage('range must be between 3- 12 characters'),
    //body('birthDate').isDate().withMessage('birthDate must be of type Date'),
    body('password').trim().notEmpty().withMessage('password is required')
                    .isLength({min:8}).withMessage('password must atleast be 8 letters')
                    .matches(/^[\p{L}\p{N}\s.,!?@#$_-]+$/u).withMessage('can only contain letters'),
    body('confirmPassword').trim().notEmpty().withMessage('password is required')
        .custom((password, {req}) =>{
            const ogPass = req.body.password
            if(password !== ogPass){
                throw new Error('passwords do not match');
            }
            return true;
    })
]
const login = [
    body('email').trim().notEmpty().withMessage('Email is a required field')
                 .isString().withMessage('Email field only accepts string type input')
                 .isEmail().withMessage('Email format is invalid')
                 .normalizeEmail(),
    body('password').trim().notEmpty().withMessage('password is required')
                    .isLength({min:8}).withMessage('password must atleast be 8 letters')
                    .matches(/^[\p{L}\p{N}\s.,!?@#$_-]+$/u).withMessage('can only contain letters'),
]

const validate={
    newAccount,
    login,
}
export{
    validate
}