const express = require("express");
const router = express.Router();
const { body, validationResult } = require("express-validator");
function validarCPF(cpf) {
   cpf = cpf.replace(/\D/g, "");
   if (cpf.length !== 11) return false;
   if (/^(\d)\1+$/.test(cpf)) return false;
   let soma = 0;
   let resto;
   for (let i = 1; i <= 9; i++) {
       soma += parseInt(cpf.substring(i - 1, i)) * (11 - i);
   }
   resto = (soma * 10) % 11;
   if (resto === 10 || resto === 11) resto = 0;
   if (resto !== parseInt(cpf.substring(9, 10))) return false;
   soma = 0;
   for (let i = 1; i <= 10; i++) {
       soma += parseInt(cpf.substring(i - 1, i)) * (12 - i);
   }
   resto = (soma * 10) % 11;
   if (resto === 10 || resto === 11) resto = 0;
   if (resto !== parseInt(cpf.substring(10, 11))) return false;
   return true;
}
router.get("/", (req, res) => {
   res.render("pages/index", {
       retorno: null,
       valores: {
           nome: "",
           cpf: "",
           valorVenda: ""
       },
       erros: null
   });
});
router.post(
   "/classificar",
   body("nome")
       .notEmpty().withMessage("Nome obrigatório")
       .isLength({ min: 3 }).withMessage("O nome deve possuir no mínimo 3 caracteres"),
   body("cpf")
       .notEmpty().withMessage("CPF obrigatório")
       .custom((value) => {
           if (!validarCPF(value)) {
               throw new Error("CPF inválido");
           }
           return true;
       }),
   body("valorVenda")
       .notEmpty().withMessage("Valor da venda obrigatório")
       .isFloat({ gt: 0 }).withMessage("O valor da venda deve ser maior que zero"),
   (req, res) => {
       const errors = validationResult(req);
       if (!errors.isEmpty()) {
           return res.render("pages/index", {
               retorno: null,
               valores: req.body,
               erros: errors.array()
           });
       }
       let nome = req.body.nome;
       let cpf = req.body.cpf;
       let valorVenda = parseFloat(req.body.valorVenda);
       let percentual = 0;
       if (valorVenda <= 5000) {
           percentual = 3;
       } else if (valorVenda <= 15000) {
           percentual = 5;
       } else {
           percentual = 7;
       }
       let valorComissao = valorVenda * (percentual / 100);
       let objJson = {
           nome,
           cpf,
           valorVenda: valorVenda.toFixed(2),
           percentual,
           valorComissao: valorComissao.toFixed(2)
       };
       res.render("pages/index", {
           retorno: objJson,
           valores: req.body,
           erros: null
       });
   }
);
module.exports = router;
