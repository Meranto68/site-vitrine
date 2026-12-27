import{ts as e}from"./index-BP6jQ13s.js";var t=`

Bien cordialement,
{auteur}
{clinique}`,n=[`prenom`,`poste`,`contrat`,`auteur`,`clinique`],r={prenom:`prénom du destinataire`,poste:`poste demandé`,contrat:`type de contrat`,auteur:`personne qui écrit`,clinique:`nom de la clinique`,application:`nom de l'appli`,duree:`durée de conservation des candidatures, par exemple « 2 ans »`},i=[{cle:`recru_accuse`,module:`recrutement`,groupe:`Mails du recrutement`,emoji:`📨`,titre:`Accusé de réception`,variables:n,sujet:`Votre candidature – {clinique}`,corps:`Bonjour {prenom},

Nous avons bien reçu votre candidature au poste de {poste} et vous en remercions. Nous l'étudions avec attention et reviendrons vers vous rapidement.`+t},{cle:`recru_convocation`,module:`recrutement`,groupe:`Mails du recrutement`,emoji:`📅`,titre:`Convocation à un entretien`,variables:n,sujet:`Entretien – poste de {poste}`,corps:`Bonjour {prenom},

Votre candidature a retenu notre attention. Nous serions heureux de vous rencontrer pour un entretien le [DATE] à [HEURE] à la clinique.

Merci de nous confirmer votre présence.`+t},{cle:`recru_essai`,module:`recrutement`,groupe:`Mails du recrutement`,emoji:`🧪`,titre:`Proposition de journée d'essai`,variables:n,sujet:`Journée d'essai – poste de {poste}`,corps:`Bonjour {prenom},

Suite à notre entretien, nous vous proposons une journée d'essai le [DATE] de [HEURE] à [HEURE].
Prévoyez une tenue adaptée.`+t},{cle:`recru_proposition`,module:`recrutement`,groupe:`Mails du recrutement`,emoji:`🤝`,titre:`Proposition d'embauche`,variables:n,sujet:`Proposition d'embauche – poste de {poste}`,corps:`Bonjour {prenom},

Nous avons le plaisir de vous proposer le poste de {poste} en {contrat}, à compter du [DATE].

Merci de nous faire part de votre réponse avant le [DATE].`+t},{cle:`recru_refus`,module:`recrutement`,groupe:`Mails du recrutement`,emoji:`✉️`,titre:`Réponse négative`,variables:[...n,`duree`],sujet:`Votre candidature – {clinique}`,corps:`Bonjour {prenom},

Nous vous remercions de l'intérêt que vous portez à notre clinique. Après étude attentive, nous ne pouvons malheureusement pas donner une suite favorable à votre candidature.

Conformément au RGPD, vos données seront conservées {duree} maximum, sauf demande de suppression de votre part.

Nous vous souhaitons pleine réussite dans vos recherches.`+t},{cle:`invitation`,groupe:`Arrivée dans l'appli`,emoji:`👋`,titre:`Mot d'accueil de l'e-mail d'invitation`,variables:[`prenom`,`clinique`,`application`],aide:`Sous « Vous êtes invité(e) à rejoindre l'application ».`,corps:`Planning, congés, heures, tâches et objectifs : tout est réuni au même endroit.`}],a=Object.fromEntries(i.map(e=>[e.cle,e])),o=(t,n)=>{let r=e.textes[t]?.[n];return typeof r==`string`&&r.trim()?r:a[t][n]||``},s=(e,t)=>e.replace(/\{(\w+)\}/g,(e,n)=>t[n]===void 0?e:t[n]),c=e=>({sujet:o(e,`sujet`),corps:o(e,`corps`)});function l(e,t={}){let n=c(e);return{sujet:s(n.sujet,t),corps:s(n.corps,t)}}export{l as a,s as i,r as n,c as r,i as t};