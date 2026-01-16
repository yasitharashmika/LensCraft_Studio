package com.example.lenscraft_studio_backend.service.impl;

import com.google.api.client.googleapis.javanet.GoogleNetHttpTransport;
import com.google.api.client.json.gson.GsonFactory;
import com.google.api.services.drive.Drive;
import com.google.api.services.drive.DriveScopes;
import com.google.api.services.drive.model.FileList;
import com.google.api.client.auth.oauth2.Credential;
import com.google.api.client.extensions.java6.auth.oauth2.AuthorizationCodeInstalledApp;
import com.google.api.client.extensions.jetty.auth.oauth2.LocalServerReceiver;
import com.google.api.client.googleapis.auth.oauth2.GoogleAuthorizationCodeFlow;
import com.google.api.client.googleapis.auth.oauth2.GoogleClientSecrets;
import com.google.api.client.util.store.FileDataStoreFactory;
import com.google.api.client.http.FileContent;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import java.io.*;
import java.security.GeneralSecurityException;
import java.util.Collections;
import java.util.List;

@Service
public class GoogleDriveService {

    private static final String APPLICATION_NAME = "LensCraft Studio";
    private static final GsonFactory JSON_FACTORY = GsonFactory.getDefaultInstance();
    private static final String TOKENS_DIRECTORY_PATH = "tokens";
    private static final List<String> SCOPES = Collections.singletonList(DriveScopes.DRIVE_FILE);
    private static final String CREDENTIALS_FILE_PATH = "/credentials.json";

    private Drive driveService;

    public GoogleDriveService() throws IOException, GeneralSecurityException {
        this.driveService = getDriveService();
    }

    private Drive getDriveService() throws IOException, GeneralSecurityException {
        InputStream in = GoogleDriveService.class.getResourceAsStream(CREDENTIALS_FILE_PATH);
        if (in == null) throw new FileNotFoundException("Resource not found: " + CREDENTIALS_FILE_PATH);

        GoogleClientSecrets clientSecrets = GoogleClientSecrets.load(JSON_FACTORY, new InputStreamReader(in));

        GoogleAuthorizationCodeFlow flow = new GoogleAuthorizationCodeFlow.Builder(
                GoogleNetHttpTransport.newTrustedTransport(), JSON_FACTORY, clientSecrets, SCOPES)
                .setDataStoreFactory(new FileDataStoreFactory(new java.io.File(TOKENS_DIRECTORY_PATH)))
                .setAccessType("offline")
                .build();

        LocalServerReceiver receiver = new LocalServerReceiver.Builder().setPort(8888).build();
        Credential credential = new AuthorizationCodeInstalledApp(flow, receiver).authorize("user");

        return new Drive.Builder(GoogleNetHttpTransport.newTrustedTransport(), JSON_FACTORY, credential)
                .setApplicationName(APPLICATION_NAME)
                .build();
    }

    // ✅ UPDATED: Now accepts customFileName to match the Order ID format
    public String uploadFileToDrive(MultipartFile multipartFile, String folderName, String customFileName) throws IOException {
        String folderId = getOrCreateFolder(folderName);

        com.google.api.services.drive.model.File fileMetadata = new com.google.api.services.drive.model.File();
        // Set the name to the Custom Name (e.g., 12_1.png) passed from Controller
        fileMetadata.setName(customFileName);
        fileMetadata.setParents(Collections.singletonList(folderId));

        File tempFile = File.createTempFile("upload", null);
        multipartFile.transferTo(tempFile);
        FileContent mediaContent = new FileContent(multipartFile.getContentType(), tempFile);

        com.google.api.services.drive.model.File file = driveService.files().create(fileMetadata, mediaContent)
                .setFields("id, webViewLink")
                .execute();

        tempFile.delete();
        return file.getId();
    }

    public String getOrCreateFolder(String folderName) throws IOException {
        String query = "mimeType='application/vnd.google-apps.folder' and name='" + folderName + "' and trashed=false";
        FileList result = driveService.files().list().setQ(query).setSpaces("drive").setFields("files(id, name)").execute();

        if (result.getFiles().isEmpty()) {
            return createFolder(folderName);
        } else {
            return result.getFiles().get(0).getId();
        }
    }

    private String createFolder(String folderName) throws IOException {
        com.google.api.services.drive.model.File fileMetadata = new com.google.api.services.drive.model.File();
        fileMetadata.setName(folderName);
        fileMetadata.setMimeType("application/vnd.google-apps.folder");
        com.google.api.services.drive.model.File file = driveService.files().create(fileMetadata).setFields("id").execute();
        return file.getId();
    }
}