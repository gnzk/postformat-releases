// src/main/restore/unattendGenerator.ts
var INPUT_LOCALES = {
	"br-abnt2": "0416:00010416",
	us: "0409:00000409",
	"us-international": "0409:00020409",
	es: "0c0a:0000040a"
};
function escapeXml(value) {
	return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}
/**
* Gera um autounattend.xml SIMPLES e auditável. Sem chave de produto, sem
* bypass de requisitos e sem scripts. A senha local fica em texto no XML;
* a UI avisa e o arquivo é gravado com permissão restrita.
*/
function generateUnattendXml(rawOptions) {
	const options = UnattendOptionsSchema.parse(rawOptions);
	const language = options.language;
	const inputLocale = INPUT_LOCALES[options.keyboardLayout];
	const computerName = escapeXml(options.computerName);
	const account = escapeXml(options.localAccountName);
	const password = escapeXml(options.localAccountPassword);
	return `<?xml version="1.0" encoding="utf-8"?>
<!-- Gerado pelo PostFormat. Contém uma senha local em texto; trate como segredo. -->
<unattend xmlns="urn:schemas-microsoft-com:unattend">
  <settings pass="windowsPE">
    <component name="Microsoft-Windows-International-Core-WinPE" processorArchitecture="amd64" publicKeyToken="31bf3856ad364e35" language="neutral" versionScope="nonSxS" xmlns:wcm="http://schemas.microsoft.com/WMIConfig/2002/State" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
      <SetupUILanguage>
        <UILanguage>${language}</UILanguage>
      </SetupUILanguage>
      <InputLocale>${inputLocale}</InputLocale>
      <SystemLocale>${language}</SystemLocale>
      <UILanguage>${language}</UILanguage>
      <UserLocale>${language}</UserLocale>
    </component>
    <component name="Microsoft-Windows-Setup" processorArchitecture="amd64" publicKeyToken="31bf3856ad364e35" language="neutral" versionScope="nonSxS" xmlns:wcm="http://schemas.microsoft.com/WMIConfig/2002/State" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
      <UserData>
        <AcceptEula>true</AcceptEula>
      </UserData>
    </component>
  </settings>
  <settings pass="oobeSystem">
    <component name="Microsoft-Windows-International-Core" processorArchitecture="amd64" publicKeyToken="31bf3856ad364e35" language="neutral" versionScope="nonSxS" xmlns:wcm="http://schemas.microsoft.com/WMIConfig/2002/State" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
      <InputLocale>${inputLocale}</InputLocale>
      <SystemLocale>${language}</SystemLocale>
      <UILanguage>${language}</UILanguage>
      <UserLocale>${language}</UserLocale>
    </component>
    <component name="Microsoft-Windows-Shell-Setup" processorArchitecture="amd64" publicKeyToken="31bf3856ad364e35" language="neutral" versionScope="nonSxS" xmlns:wcm="http://schemas.microsoft.com/WMIConfig/2002/State" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
      <ComputerName>${computerName}</ComputerName>
      <TimeZone>${escapeXml(options.timeZone)}</TimeZone>
      <OOBE>
        <HideEULAPage>true</HideEULAPage>
        <HideOnlineAccountScreens>true</HideOnlineAccountScreens>
        <HideWirelessSetupInOOBE>true</HideWirelessSetupInOOBE>
        <ProtectYourPC>3</ProtectYourPC>
      </OOBE>
      <UserAccounts>
        <LocalAccounts>
          <LocalAccount wcm:action="add">
            <Name>${account}</Name>
            <DisplayName>${account}</DisplayName>
            <Group>Administrators</Group>
            <Password>
              <Value>${password}</Value>
              <PlainText>true</PlainText>
            </Password>
          </LocalAccount>
        </LocalAccounts>
      </UserAccounts>
    </component>
  </settings>
</unattend>
`;
}
