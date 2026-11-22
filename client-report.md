The client send me the below, he said from the tenant side:

don’t fix yet, let confirm and analyze the write out the error and create an  implementation plan and also identify anyone that is blocked contract or require backend:


LANDLORD
-  About this property section: This is very important section for extra information that the user may want to add as sales peach), Posters need to have access to the “about this property” section to edit the existing prefilled info, as well as add more details as needed. We can cap the words at maybe 500 letters. 
-	Let the poster be the one to type in the title that is most suitable for their properties, That will easily solve most of the listing problems. 
-	We need “OTHERS” under the property type & listing purpose. This is to allow users to post any other property that doesn’t fall under any of the existing 
-	We used to have the ability to crop or resize the images, but we can’t anymore. 
-	Edit my listening is not working right. (I selected Hotel / entertainment while listing, but it keeps resetting back to RETAIL SHOP after posting it. 
-	Couple of info keep changing on the listed property after been posted. 
-	Default 5-star rating is still reflecting on my profile despite having a different confirmed rating by my tenant. 
-	Inspection deposit will always attract a platform fee which will be xyz % percent of the inspection total. This fee will be removed from the total before hitting the agent’s account. (Allow fee setting on the admin dashboard).
-	Properties on the homepage needs to be rotating/cycling around to cover all the properties in our database. Currently, all properties are static and only showing the last 10 to 12 posted properties…. THIS IS TOTALLY UNACCEPTABLE!!! All properties must get equal chances to be on the top page randomly. 

•	We need to remove all the legal document subscriptions from the Premium page as they will be a pay as you go services just like the inspection booking. The user will see the price to be paid during the generation based on the state selected and the price set-forth by the admin will populate as the last action to be taken in order to generate legal doc.  
•	Then we need to add property posting access that is not an all-inclusive…, just the posting access. (Most people would prefer to pay for only things they would need).
-	Boosting: I used my free boosting credit already, therefore, I need to get a pop-up message that reminds me that I only have 1 free boosting attached to my prime subscription.  
-	We need 15 days, 30 days, and 3 months bosting to select from instead of the 7 & 14 days that we currently have). 
•	Canceling subscription should have a refund rule tip/pop-up message.  Currently, canceled sub continue to run instead of halting the service with option to submit refund request form to support center). 
-	No refund for pay as you go services, while other subscription may get refund approval upon review and manual approval by a support agent. Qualify refund with attract prorated charges plus refund process fee. 
•	No option to use my accumulated points when checking out 
•	From the directory, the “active listing number of properties” for each agent is inactive… reading zero.. Also, no landlord account is currently active. 
•	Active lease section only allows 1 property to be active. Meanwhile, the tenant may be having multiple active lease (shop and a house and so on). 
•	HOMEPAGE NEED TO BE AN UNLIMITED SCROLLING!!!! OR increase the allowable properties up to 50. By the time users get to the bottom, they may decide to search for a specific property.  Also, are we going to have any footnote added?
•	Currently not getting message alert notification/tones. 
•	Currently getting OTP code for money withdrawal,,… now, 
-	What is the purpose for that code or where does the user need it to process the request? 
-	What approval mechanism is in place for withdrawal request made by users (current withdrawal request are pending). 
•	Still getting the Offline status while actively online and chatting with a client. 
•	Add a “delete chat” to the more option on the message page. Now added, but not functioning. 
•	Ensure that the admin can change the % charged as platform fee when conducting a withdrawal. 

LEGAL DOCUMENT GENERATION & OTHER SUBSCRIPTIONS:  

FLOW: 
*Step 1:* Selection & Intake Questionnaire
• The Trigger: The user clicks "Request Agreement" on the platform's and/or directly from a property listing page.
• Document Choice: They select the required transaction type (e.g., Residential Tenancy Agreement, Deed of Assignment, or Commercial Lease).
• Smart Questionnaire: The user is guided through a conversational, mobile-friendly form to capture key data:
	• Parties involved (Full names and official IDs of Landlord/Tenant or Buyer/Seller).
	• Property details (Exact address, structural description).
	• Financial terms (Rent/sale price, payment frequency, cautionary deposits).
	• Specific rules (Pet policies, subletting rules, termination notice periods).

*Step 2:* Automated Draft Generation & Dynamic Pricing
• Instant Assembly: As soon as the user hits "Next," the platform's backend instantly injects the data fields into a standardized, high-quality legal template.
• Review Screen: The user sees an *un-downloadable, watermarked preview screen* showing their inputted details arranged in standard legal format.
• The Checkout: The system displays a transparent pricing breakdown (price is determined by the state selected as set forthby the admin):
	• Legal Review & Franking Fee: ₦15,000 (sample)
	• Platform Technology Fee: ₦5,000 (sample number)
	• Total Price: ₦20,000
*Step 3:* Payment Securement
• Gateway Integration: The user pays instantly via payment gateway (Paystack).
• Escrow Holding: The funds are split automatically by the payment gateway or our backend: ₦5,000 moves to our platform wallet, and ₦15,000 is placed in a temporary escrow hold pending successful lawyer fulfillment.
*Step 4:* Automated Matching & Lawyer Dashboard Notification
• The Ping: The platform's algorithm pings the network of verified, active lawyers using a *first-to-accept system* (similar to a ride-hailing app).
• Lawyer Interface: The accepting lawyer logs into their secure legal portal and sees:
	• The pre-filled, fully formatted document.
	• A clear summary sheet highlighting the custom terms entered by the user.
	tser, Confirm compliance with Nigerian property laws for the state of property address.
Step 5: Professional Review, Sign, and Seal (SLA Window)
• The 5-10 Minute Check: The lawyer reviews the document to ensure everything is legally sound. If a change is needed, they can edit text blocks directly on the screen.
• Digital Franking: Once satisfied, the lawyer clicks "Approve & Frank."
• The Signature & Stamp: The platform overlays the lawyer's pre-verified digital signature and automatically embeds their official NBA Digital Stamp (e-stamp) and Enrollment Number onto the document's final page.
*Step 6:* Delivery & Wallet Settlement
• Notification: The user receives an instant in-app and email notification: "Your legally verified agreement is ready."
• Secure Download: The user logs back into the platform to download a secured, high-resolution PDF featuring the lawyer's signature and NBA seal.
• Payout Release: The backend triggers the release of the escrowed ₦15,000 directly into the network lawyer's wallet, which they can cash out to their Nigerian bank account or the can adopt a monthly payment process. 
Key System Requirements for this Flow

-	Watermarking: Backend image/text overlay, Prevents users from screenshotting or stealing the draft before payment.
-	Escrow Routing	Split-payment APIs (Paystack)	*Keeps platform revenue and lawyer professional fees separate for regulatory compliance.*
•	Apply notice for users to know that generating document is not an automatic enforcement. 
•	Notice of secure data processing 
•	Noce that the generating document will be reviewed by an attorney, approved and authenticated making it valid and acceptable as legal document and acceptable in the court of law. 

GENERAL RULES ON LEGAL DOC & NON-LEGAL DOC:

-	Legal Docs: Follow this sequence to generate: (Select doc > select state & fill-in info > preview doc > make payment…to triggers the “generate/submit for legal review action”.
-	Legal Docs are: pay as you go service with option to pay from account balance, or through paystack at the point of generating that specific document. 
-	Legal Docs: Nothing like legal document credit. All payment should maintain the standard naira value.
-	Legal Doc: Prices for each document is determined by the governing state selected by the user (make this a dropdown states as this will apply the right legal fee), not a flat rate pricing across all the states. 
-	Admin agent must be able to set prices for each state on the dashboard. 
-	Legal documents: shall have two charges/fees: 1. Legal fee 2. Platform convenience fee.
-	Non-legal Doc: shall only have platform convenience fee. (This can be unlimited with prime subscription).
-	Non-Legal Doc: can be paid as you go as well, use document credit as applicable. (Admin can decide to set this at zero for non-legal docs or at a price). 

•	FINAL NOTICE TO QUIT
-	Unable to upload landlord signature or any means to add my signature. (only letter impute is available). 
•	RENT RECEIPT:
-	Perfect design!
-	Ability to preview it before issuing it is needed. 
-	Enable payment option for all documents before generating including this. Admin may set price @ 0 or as needed. 
•	TENANCY AGREEMENT:
-	Should follow the legal Doc sequence in the general rule. 
•	7 DAYS NOTICE TO QUIT:
-	Should reflect as INITIAL NOTICE TO QUIT:
-	This is what it required 6 months, 3 months or 1 month prior to tenancy expiration depending on the type of tenancy terms in play. 
-	This should follow the legal doc sequence of generation. 
-	Missing manual entry of information.
•	30 DAYS NOTICE OF OWNER’S INTENTION TO RECOVER: 
-	Follow the legal doc sequence. 
-	Missing manual entry option for the tenant info. 
•	PROPERTY CONDITION: 
-	When viewing it on the phone, some info are misaligned…,, though well aligned after downloading it. 
-	After being issued, is it possible for the tenant to open it from their vault and edit or they will always have to print it out to fill? 
-	Apply platform convenience fee option as well.  

AGENTS
-	Service provider consist of repetition of account (Danny’s account appears twice), Landlord account still not showing. 

•	Service Provider: (can’t verify if it is protected with subscription yet)
•	
-	Service fee will be deducted from the inspection fee once the inspection is completed. (That is, for every inspection fee deposited, the platform will impose a certain convenience fee for each transaction.) Ensure the admin can set this fee from the dashboard. (Notify the user of this fee when adding the price breakdown during the property listing.)
•	I rated John Douglas account with a 4 stars, but a default 5 stars are still reflecting on his profile. (Rating aren’t working right across the board for now). 
•	Unable to send a direct service request to an artisan. (“Failed to submit service request”). 

SERVICE PROVIDERS
•	Kindly approve the artisan’s accounts on the backend so that we can test some proposal features and communication tools. (Currently unable to test them due to verification delay).
•	Under my proposal: unable to accept or decline job proposals received. 
•	For new accounts prior to activating the free trial, some info on the homepage are misaligned and out of the section box. 
•	Job alert says it is pending server-side notification engine development. (When will this be available?)
•	Under “My proposal” > All > nothing is listed, meanwhile I have some received proposals on my account. 

OTHER FEATURES IN SIGHT:
•	Land listings for rent and for sale
•	Hose listing for sale 
•	Interactive map listing (This will allow users to view property listings on an interactive map with their prices. 
•	Corporate/organizational level account + staff management tools. 
•	Rent and payment management (reminder, receipt, payment records, reporting)
