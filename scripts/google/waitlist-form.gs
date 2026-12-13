/**
 * Udyam Veda - waitlist form builder.
 * Creates the Google Form described in docs/marketing/waitlist-form.md,
 * plus a responses spreadsheet, and links the two.
 * Run: createWaitlistForm()
 */
function createWaitlistForm() {
  var form = FormApp.create('Udyam Veda - Join the waitlist');
  form.setDescription('Two minutes, 13 questions. Tell us what your business does and what you need from the workspace. We invite small batches every week, starting with businesses whose answers match what the workspace does best.');
  form.setCollectEmail(false);
  form.setProgressBar(true);
  form.setAllowResponseEdits(true);
  form.setLimitOneResponsePerUser(false);
  form.setConfirmationMessage("You're on the list. We invite small batches every week, starting with businesses whose answers match what the workspace does best. Reply to the confirmation email if anything changes.");

  // ---------- Page 1: about your business ----------
  form.addSectionHeaderItem()
    .setTitle('About your business')
    .setHelpText('Five quick questions so we know who we are talking to.');

  form.addTextItem()
    .setTitle('What do you run?')
    .setHelpText('e.g. garment unit in Tiruppur, dairy farm, D2C skincare brand, consultancy')
    .setRequired(true);

  form.addTextItem()
    .setTitle('Where is it based?')
    .setHelpText('City and state');

  form.addMultipleChoiceItem()
    .setTitle('Which stage are you at?')
    .setRequired(true)
    .setChoiceValues([
      'Idea / exploring',
      'Setting up (registrations in progress)',
      'Running, under 2 years',
      'Running, 2-5 years',
      'Running, 5+ years',
      'I support businesses rather than run one'
    ]);

  form.addMultipleChoiceItem()
    .setTitle('How do you operate?')
    .setChoiceValues([
      'Sole proprietor / individual',
      'Partnership or LLP',
      'Private limited company',
      'Self-help group / family livelihood unit',
      'Cooperative or society',
      'Not registered yet'
    ]);

  form.addMultipleChoiceItem()
    .setTitle('Which sector fits best?')
    .showOtherOption(true)
    .setChoiceValues([
      'Manufacturing / fabrication',
      'Agri, dairy, food processing',
      'Retail or trading',
      'Services / consultancy',
      'Textiles, handicrafts, artisan work',
      'Technology / software',
      'Tourism, hospitality, logistics'
    ]);

  // ---------- Page 2: what you need ----------
  form.addPageBreakItem()
    .setTitle('What you need from Udyam Veda')
    .setHelpText('What is actually blocking you, and how you look for help today.');

  form.addCheckboxItem()
    .setTitle('What are you trying to solve in the next 3 months?')
    .setHelpText('Pick up to 3.')
    .showOtherOption(true)
    .setChoiceValues([
      'Find a scheme, subsidy or loan I qualify for',
      'Understand a registration or licence (Udyam, GST, FSSAI, BIS)',
      'Get my documents and application ready',
      'Track deadlines and follow-ups',
      'Find buyers, tenders or export markets',
      'Understand my sector and competition'
    ])
    .setValidation(FormApp.createCheckboxValidation().requireSelectAtMost(3).build());

  form.addMultipleChoiceItem()
    .setTitle('How do you find scheme information today?')
    .setChoiceValues([
      'Search engines',
      'Government portals (myScheme, ministry sites)',
      'A consultant or CA',
      'Industry association / WhatsApp groups',
      'I mostly do not; it is too hard'
    ]);

  form.addCheckboxItem()
    .setTitle('What usually stops you?')
    .setHelpText('Pick up to 2.')
    .setChoiceValues([
      'I cannot tell if I am eligible',
      'The official language is unclear',
      'I do not know which documents are needed',
      'The portal or process fails',
      'I start, then lose track of it',
      'I am not sure it is worth the effort'
    ])
    .setValidation(FormApp.createCheckboxValidation().requireSelectAtMost(2).build());

  form.addMultipleChoiceItem()
    .setTitle('How many schemes have you actually applied for in the last 2 years?')
    .setChoiceValues([
      'None',
      '1',
      '2-3',
      '4 or more',
      'Applied but never completed one'
    ]);

  // ---------- Page 3: early access and contact ----------
  form.addPageBreakItem()
    .setTitle('Early access')
    .setHelpText('Two questions, then a way to reach you.');

  form.addParagraphTextItem()
    .setTitle('What should the workspace do first for you?')
    .setHelpText('One sentence is enough. We are building the first version around these answers.');

  form.addMultipleChoiceItem()
    .setTitle('Would you join a 20-minute call to shape it?')
    .setChoiceValues([
      'Yes, and the best way to reach me is below',
      'Maybe later',
      'No, just keep me posted'
    ]);

  form.addTextItem()
    .setTitle('Email')
    .setHelpText('We only use this for beta invitations.')
    .setRequired(true)
    .setValidation(FormApp.createTextValidation().requireTextIsEmail().build());

  form.addTextItem()
    .setTitle('WhatsApp number')
    .setHelpText('Include country code. Optional, and only used for beta invitations.');

  // ---------- responses spreadsheet ----------
  var ss = SpreadsheetApp.create('Udyam Veda - Waitlist responses');
  var sheetId = ss.getId();
  form.setDestination(FormApp.DestinationType.SPREADSHEET, sheetId);

  // Name the responses tab and freeze the header row.
  var dest = SpreadsheetApp.openById(sheetId);
  var tab = dest.getSheets()[0];
  tab.setName('waitlist');
  tab.setFrozenRows(1);

  var items = form.getItems();
  Logger.log('ITEMS: ' + items.length);
  Logger.log('FORM_EDIT: ' + form.getEditUrl());
  Logger.log('FORM_PUBLIC: ' + form.getPublishedUrl());
  Logger.log('SHEET: ' + ss.getUrl());
  Logger.log('SHEET_ID: ' + sheetId);
  return form.getPublishedUrl();
}
