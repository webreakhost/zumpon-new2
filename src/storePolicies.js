// Owner-approved business details must be supplied before production launch.
export const storeDetails = {
  legalName: '', address: '', supportEmail: '', supportPhone: '',
  grievanceName: '', grievanceDesignation: '', grievanceEmail: '', grievancePhone: '',
  returnWindow: '', refundTimeline: '', deliveryCoverage: '', deliveryEstimate: '',
  shippingCharges: '', cancellationCutoff: '', policyEffectiveDate: ''
};
export const policies = {
  delivery: { title:'Shipping & delivery', intro:'Everything you need to know about receiving your Zumpon order.', icon:'truck', sections:[
    ['Delivery locations','Delivery availability depends on the shipping address, product and courier serviceability. Confirm your PIN code before placing an order.'],
    ['Dispatch and delivery','Processing and delivery estimates will be shown at checkout once the shipping service is connected. Estimates can vary due to holidays, remote locations and service interruptions.'],
    ['Shipping charges','Any applicable delivery charges must be displayed before you confirm payment.'],
    ['Tracking your order','Open My Account and select your order to check the available order and shipment updates. Contact support if your delivery is delayed, missing or damaged.'],
    ['Incorrect address or failed delivery','Check your address and phone number before ordering. Contact support promptly if the address needs correction or the courier cannot reach you.']
  ], pending:['Serviceable locations','Dispatch and delivery estimates','Shipping fees and free-shipping threshold','Courier and tracking integration']},
  returns: { title:'Returns & exchanges', intro:'Find out how to request a return or exchange and what happens next.', icon:'return', sections:[
    ['Return eligibility','Check the product-specific conditions and approved return window before buying. For a change-of-mind return, keep the item, packaging, tags and accessories in appropriate condition.'],
    ['Wrong, damaged or defective items','Contact support with your order reference and a description of the problem. Product exclusions do not remove your rights under applicable consumer protection laws.'],
    ['How to request a return','Open your order in My Account and contact support. Include the item name, reason and relevant evidence if available. Wait for return instructions before sending the item back.'],
    ['Exchanges','Exchange availability depends on the product, stock, size and approved return conditions. If an exchange is unavailable, support can explain the applicable remedy.'],
    ['Return inspection and costs','Return handling, collection and any applicable costs must be communicated clearly. A return inspection must not be used to deny applicable statutory remedies.']
  ],pending:['Return window by category','Exchange eligibility','Pickup and return shipping charges','Return address and inspection criteria']},
  refund:{title:'Refund policy',intro:'Understand how eligible refunds are reviewed and processed.',icon:'refund',sections:[
    ['When a refund may apply','An eligible cancellation, accepted return, non-delivery or product issue may qualify for a refund under the approved policy and applicable law.'],
    ['Refund review','Support reviews the order, payment and relevant return information. You should receive an update on the outcome and any next steps.'],
    ['Refund method','The available refund method depends on the original payment method and the approved refund process. Never share card PINs, OTPs or internet banking passwords.'],
    ['Refund processing','Accepted refunds must be processed within the applicable legal and payment-provider requirements. The confirmed store processing estimate will be published before launch.'],
    ['Missing or delayed refund','Keep the order number and refund reference. Contact support if a confirmed refund has not arrived within the stated processing period.']
  ],pending:['Refund processing estimate','Cash-on-delivery refund method','Payment provider and refund reference workflow']},
  cancellation:{title:'Cancellation policy',intro:'Need to change your plans? Here is how to request cancellation.',icon:'cancel',sections:[
    ['Request cancellation','Contact support with your order reference as soon as you decide to cancel. Cancellation availability depends on the order status and approved conditions.'],
    ['Orders already dispatched','If the order has been dispatched, support will explain whether cancellation or the appropriate return process is available.'],
    ['Cancellation by Zumpon','If an order cannot be fulfilled, customers should receive an explanation and the applicable refund or remedy.'],
    ['Cancellation fees','Any cancellation charge must be disclosed and comply with applicable consumer law, including rules on reciprocal cancellation charges.']
  ],pending:['Cancellation cutoff','Order cancellation workflow and fee policy']},
  privacy:{title:'Privacy policy',intro:'Learn what information is needed for shopping and how your privacy should be protected.',icon:'shield',sections:[
    ['Information collected','The intended store may collect account details, contact information, shipping address, order history and support correspondence. Website preferences may be stored on your device.'],
    ['Why information is used','Information is intended to support account access, orders, fulfilment, customer assistance, fraud prevention and legal obligations. Optional promotional communications should be separately chosen.'],
    ['Service providers','The live store may use payment, delivery, hosting and communications providers. Their roles and actual data-sharing arrangements must be accurately disclosed before launch.'],
    ['Storage and security','Information should be retained only as necessary for the stated purposes and legal obligations, using appropriate safeguards and access controls.'],
    ['Your choices and rights','Customers should have a way to manage account information, withdraw applicable consent, request correction or erasure, and raise a privacy complaint in accordance with applicable law.'],
    ['Contact and updates','The verified privacy contact and effective date must be displayed. The live notice must reflect actual processing practices and applicable Indian data protection requirements.']
  ],pending:['Legal data controller identity and contact','Actual data types, vendors and retention schedule','Privacy request and consent withdrawal channels','Effective date and legal review']},
  terms:{title:'Terms & conditions',intro:'Key conditions for using Zumpon and placing orders.',icon:'file',sections:[
    ['Using the website','Use the store lawfully, provide accurate information and keep your account credentials confidential. Purchases by minors must follow applicable requirements.'],
    ['Products and pricing','Product descriptions, variants, availability and prices should be accurate. The final payable amount and any applicable charges must be shown before purchase.'],
    ['Orders and payments','An order is subject to the stated acceptance process and product availability. Payments must use the available checkout methods and verified payment channels.'],
    ['Delivery, cancellations and returns','The relevant published policies, product-specific conditions and applicable legal rights apply to your order.'],
    ['Intellectual property and reviews','Respect the rights of others and submit genuine, relevant reviews. Do not use the service for fraudulent or unlawful activity.'],
    ['Complaints and applicable law','You may contact the designated grievance team and use the remedies available under applicable Indian law. Nothing in these terms removes mandatory consumer rights.']
  ],pending:['Legal merchant name, address and contact information','Order acceptance and fulfilment model','Applicable commercial terms and effective date']},
  cookies:{title:'Cookie & storage policy',intro:'Understand how browser storage can support your shopping experience.',icon:'cookie',sections:[
    ['Essential storage','This prototype uses browser storage for cart, wishlist and certain preview account preferences. Live authentication and session storage must be documented according to implementation.'],
    ['Optional analytics and advertising','Any optional analytics, advertising or tracking technologies must be accurately identified, with controls provided where required. This page does not claim that those services are installed.'],
    ['Managing preferences','You can manage site cookies and stored data through your browser settings. Clearing site storage may reset your saved shopping preferences.']
  ],pending:['Live cookie and third-party tracker inventory','Appropriate preference controls and consent workflow']},
  payments:{title:'Payment information',intro:'A clear guide to paying for your order.',icon:'card',sections:[
    ['Available payment methods','Confirmed payment methods will be displayed at checkout. Cash on delivery and online payment availability may depend on order and delivery eligibility.'],
    ['Payment safety','Use only the store’s verified payment flow. Never share OTPs, passwords, card PINs or complete card details with customer support.'],
    ['Failed or duplicate payments','Check your payment status and avoid repeated charges. If a payment is debited without an order confirmation, retain the transaction reference and contact support.'],
    ['Refunds','Refer to the Refund Policy for the applicable review and processing process.']
  ],pending:['Payment gateway','Enabled payment methods and COD eligibility','Failed payment reconciliation']},
  grievance:{title:'Grievance redressal',intro:'A dedicated route for unresolved complaints and customer concerns.',icon:'help',sections:[
    ['Raise a concern','Include your order reference, a concise explanation, previous support correspondence and the resolution you are seeking.'],
    ['Escalation','The appointed grievance officer’s verified name, designation and contact information must be prominently displayed before launch.'],
    ['Response and resolution','The Consumer Protection (E-Commerce) Rules require the grievance officer to acknowledge consumer complaints within 48 hours and address them within one month of receipt.'],
    ['Further assistance','Customers retain their rights to seek remedies and assistance under applicable consumer protection laws.']
  ],pending:['Appointed grievance officer and verified contacts','Complaint tracking and escalation process']},
  warranty:{title:'Warranty & product care',intro:'Understand product care, warranty coverage and after-sales assistance.',icon:'shield',sections:[
    ['Product care','Follow the product’s verified care label, manual and safety instructions.'],
    ['Warranty coverage','Where a manufacturer or seller warranty applies, its duration, coverage, exclusions and claim process should appear with the product details.'],
    ['Making a claim','Keep your order reference and relevant warranty documentation. Contact support for the correct claim route. Statutory consumer rights remain unaffected.']
  ],pending:['Verified supplier warranties and category-specific conditions']}
};
export const supportFaqs = [
  ['Where is my order?','Open My Account to see your available order updates.','account','My account'],
  ['How do I request a return?','Check the return conditions for your item and contact support with the order reference.','info/returns','Returns & exchanges'],
  ['How can I cancel my order?','Contact support promptly. Eligibility depends on order status and the confirmed cancellation conditions.','info/cancellation','Cancellation policy'],
  ['When will my refund arrive?','Refund timing depends on the approved refund process and payment provider.','info/refund','Refund policy'],
  ['How much does delivery cost?','Confirm availability and charges at checkout before placing an order.','info/delivery','Shipping & delivery'],
  ['What if I receive a damaged or incorrect product?','Contact support with your order details and a description of the issue.','info/contact','Contact us'],
  ['How do I reset my password?','Use the forgot password option on the login screen.','forgot','Reset password'],
  ['How do I manage my personal information?','Use your account settings and the privacy contact when available.','info/privacy','Privacy policy']
];
export const infoTitles={about:'About us',contact:'Contact us',support:'Help & support',faq:'Frequently asked questions',...Object.fromEntries(Object.entries(policies).map(([k,v])=>[k,v.title]))};
