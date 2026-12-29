/* Terms of Use (#/terms) and Privacy Policy (#/privacy).
   Text carried over from the previous ScaleIQ website (last updated March 2026), tidied in December 2026.
   Each section: { h: heading, b: blocks }. A block is a paragraph (string), a sub-heading ({ s: '…' }) or a list (array). */
window.SXLEGAL = (() => {
  const CO = 'ScaleIQ Private Limited', MAIL = 'contact@scaleiqglobal.com';
  const updated = 'Last updated: December 2026';

  const terms = {
    path: '/terms', name: 'Terms of Use', h: ['Terms of', 'Use'], updated,
    lead: 'These terms cover how you may use this website and everything on it.',
    intro: [
      `Welcome to the website of ${CO} (“ScaleIQ”, “we”, “our” or “us”). These Terms of Use govern your access to and use of this website, including its content and features.`,
      'By using this website, you agree to these Terms of Use. If you do not agree with them, please do not use the website.'],
    secs: [
      { h: 'Using this website', b: [
        'This website provides information about ScaleIQ, the companies in its group, their work and the energy industry.',
        'By using the website, you confirm that:',
        ['You have read and understood these Terms of Use', 'You will follow all applicable laws and regulations', 'You will use the website only for lawful and legitimate purposes'],
        'We may restrict or end access for anyone who breaks these Terms of Use.'] },
      { h: 'Purpose of the content', b: [
        'The content on this website is for general information only. It may include descriptions of services, case studies, articles and industry views.',
        'We make reasonable efforts to keep the information accurate and current. However, the content:',
        ['May not always reflect the latest developments', 'Is not professional, legal, financial or technical advice', 'Does not create a consulting or business relationship with ScaleIQ'],
        'Any decision you make based on this content is at your own discretion and risk.'] },
      { h: 'Intellectual property', b: [
        `All materials on this website, including text, graphics, logos, design elements, images, videos, documents and data, belong to ${CO} or its licensors. They are protected by copyright, trademark and other intellectual property laws.`,
        'This includes the 3D scene and animation at the top of the Home page, and all other illustrations, 3D models and animations on this website. You may not copy, record, recreate or adapt them, in full or in part, without prior written permission from ScaleIQ.',
        'You may view the content for personal, informational and non-commercial purposes only. You may not:',
        ['Copy, reproduce, modify, distribute, publish or display the content without prior written permission', 'Use any materials from the website for commercial purposes', 'Remove copyright or proprietary notices from any content'],
        'Unauthorized use may violate intellectual property laws and may result in legal action.'] },
      { h: 'Trademarks', b: [
        'The ScaleIQ name, the ScaleIQ logo and other marks shown on this website belong to ScaleIQ or their respective owners. You may not copy or use them without prior written permission from ScaleIQ.'] },
      { h: 'Acceptable use', b: [
        'Please use this website responsibly. You may not use it:',
        ['In any way that breaks local, national or international law', 'To distribute malicious software, viruses or harmful code', 'To attempt unauthorized access to systems or data connected with the website', 'To impersonate ScaleIQ, its employees or any other person or organization', 'To interfere with or disrupt the operation of the website'],
        'You must not do anything that could damage, disable, overburden or impair the website, or interfere with other people’s access to it.'] },
      { h: 'Automated access', b: [
        'You may not use bots, scraping tools, data extraction tools or other automated systems to access or collect data from this website without prior written permission from ScaleIQ.',
        'The content may not be copied, scraped, archived or reused for machine learning, artificial intelligence training or other automated processing without explicit authorization.'] },
      { h: 'Messages you send us', b: [
        'If you send ScaleIQ feedback, suggestions, inquiries or other messages through this website or by email, we may use them for business or operational purposes.',
        'Unless we agree otherwise in writing:',
        ['Your message will be treated as non-confidential, except for conversations with founders and investors that we have agreed to keep confidential', 'ScaleIQ may use it to improve services or develop solutions', 'No compensation is owed for ideas or feedback you submit'],
        'You are responsible for making sure that anything you send does not violate the rights of others.'] },
      { h: 'Links to other websites', b: [
        'This website may link to third-party websites for information and convenience. ScaleIQ does not control or endorse those websites and is not responsible for their content, policies, availability or accuracy.',
        'You visit third-party websites at your own risk.'] },
      { h: 'Disclaimer of warranties', b: [
        'The website and its content are provided on an “as is” and “as available” basis. ScaleIQ makes no warranties or representations, express or implied, about:',
        ['The accuracy or completeness of the content', 'The uninterrupted availability of the website', 'The absence of technical errors or harmful components'],
        'ScaleIQ does not guarantee that the website will always run without interruptions, delays or technical issues.'] },
      { h: 'Limitation of liability', b: [
        'To the fullest extent permitted by law, ScaleIQ and its affiliates are not liable for any damages resulting from:',
        ['Access to or use of the website', 'Reliance on its content', 'Interruptions or technical errors', 'Unauthorized access to systems or data'],
        'This includes indirect, incidental or consequential damages, such as loss of data, business opportunities or profits.'] },
      { h: 'Changes to the website', b: [
        'We may change, update or remove content at any time without notice. We may also suspend or discontinue the website, or parts of it, at our discretion.'] },
      { h: 'Changes to these terms', b: [
        'ScaleIQ may revise these Terms of Use at any time. The updated version will be posted on this page and takes effect as soon as it is published. Please check this page from time to time.'] },
      { h: 'Governing law', b: [
        'These Terms of Use are governed by and interpreted under the laws of India. Any dispute arising from the use of this website is subject to the jurisdiction of the courts located in India.'] },
      { h: 'Contact', b: ['For questions about these Terms of Use or the website, write to:', { c: [CO, MAIL] }] }]
  };

  const privacy = {
    path: '/privacy', name: 'Privacy Policy', h: ['Privacy', 'Policy'], updated,
    lead: 'This policy explains what information we collect, why we collect it and the choices you have.',
    intro: [
      `${CO} (“ScaleIQ”, “we”, “our” or “us”) respects your privacy and is committed to protecting the personal information you share with us. This Privacy Policy explains how we collect, use, keep and protect information obtained through our website and related digital interactions.`,
      'By using our website, you acknowledge that you have read and understood this Privacy Policy and agree to the practices it describes.'],
    secs: [
      { h: 'What this policy covers', b: [
        'This Privacy Policy applies to information that we collect:',
        ['Through the ScaleIQ website', 'Through email or other electronic communication between you and ScaleIQ', 'Through the letters, inquiries and requests you send us from the website'],
        'It does not apply to information collected offline, or through third-party websites, applications or services that this website links to. Those have their own privacy policies.'] },
      { h: 'Information we collect', b: [
        { s: 'Personal information' },
        'This is information that can identify you or relates directly to you. It may include your:',
        ['Name', 'Email address', 'Phone number', 'Company name', 'Job title or professional designation', 'Business contact details'],
        'We collect it when you choose to share it, for example when you write to us or ask for information.',
        { s: 'Technical and usage information' },
        'Some information may be collected automatically when you visit the website. It may include:',
        ['Internet Protocol (IP) address', 'Browser type and version', 'Device type and operating system', 'Pages viewed and navigation patterns', 'Referring websites and time of visit'],
        'This information is generally collected in aggregated or anonymized form. It helps us understand how the website performs and improve it.'] },
      { h: 'How we collect it', b: [
        { s: 'Information you give us' },
        'We collect information that you provide when you:',
        ['Write to us from the contact pages', 'Communicate with us by email or other channels', 'Request information about ScaleIQ or the companies in its group', 'Take part in surveys or give feedback'],
        { s: 'Information collected automatically' },
        'Some information may be collected through technologies such as:',
        ['Cookies and similar browser storage', 'Web analytics tools', 'Server logs']] },
      { h: 'How we use it', b: [
        'We may use the information we collect to:',
        ['Respond to your inquiries and requests', 'Provide information about ScaleIQ and the companies in its group', 'Improve how the website works and performs', 'Understand how visitors use our content', 'Share relevant updates and insights'],
        'In some cases, we may also use information to analyze trends, improve website security and support internal business operations.'] },
      { h: 'When we share it', b: [
        'ScaleIQ does not sell or rent personal information to third parties. We may share information in limited circumstances.',
        { s: 'Service providers' },
        'We may share information with trusted providers who help us run the website or support our business. These may include:',
        ['Website hosting providers', 'Analytics and performance monitoring providers', 'Email communication platforms'],
        'They are required to keep personal information confidential and may use it only for the purpose for which it was shared.',
        { s: 'Legal and regulatory requirements' },
        'We may disclose personal information when the law requires it, or when it is necessary to:',
        ['Comply with legal obligations', 'Respond to lawful requests from regulatory authorities', 'Protect the rights, safety or property of ScaleIQ, our clients or others']] },
      { h: 'Cookies and tracking technologies', b: [
        'Cookies and similar technologies store small pieces of data on your device. They can help a website remember your preferences and understand how it is used.',
        'When you first visit, we ask whether you accept non-essential cookies. Non-essential scripts load only if you choose “Accept”. Your choice is saved in your browser so that we do not ask again.',
        { k: 'You can change your choice at any time.' },
        'You can also turn off cookies in your browser settings. Some features of the website may then not work properly.'] },
      { h: 'Data security', b: [
        'ScaleIQ uses reasonable administrative, technical and organizational safeguards to protect personal information from unauthorized access, misuse, alteration or disclosure.',
        'No method of sending or storing information electronically is completely secure. You therefore provide personal information at your own discretion.'] },
      { h: 'How long we keep it', b: [
        'We keep personal information only for as long as necessary for the purposes described in this policy. These include responding to inquiries, maintaining business communications and meeting legal or regulatory obligations.',
        'When the information is no longer required, we take reasonable steps to delete or anonymize it securely.'] },
      { h: 'Your rights and choices', b: [
        'Depending on the laws that apply to you, you may have the right to:',
        ['Ask for access to the personal information we hold about you', 'Ask us to correct inaccurate or incomplete information', 'Ask us to delete personal data where appropriate', 'Object to certain processing activities', 'Withdraw your consent to marketing communications'],
        'To make a request, use the contact details at the end of this page.'] },
      { h: 'Other websites', b: [
        'This website may link to third-party websites. They operate independently and may have their own privacy policies. ScaleIQ does not control and is not responsible for their content, policies or privacy practices.'] },
      { h: 'Children’s privacy', b: [
        'This website is not intended for anyone under the age of 18. We do not knowingly collect personal information from children.',
        'If we learn that a child has provided personal information without appropriate consent, we will take reasonable steps to remove it from our records.'] },
      { h: 'Updates to this policy', b: [
        'ScaleIQ may update this Privacy Policy from time to time to reflect changes in our practices, technologies or legal obligations. Updates will be posted on this page with a new revision date. Please check this page from time to time.'] },
      { h: 'Contact', b: ['For questions about this Privacy Policy or how we handle personal information, write to:', { c: [CO, MAIL] }] }]
  };
  return { terms, privacy };
})();
