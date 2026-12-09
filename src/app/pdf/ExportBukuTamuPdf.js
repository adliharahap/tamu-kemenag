import { Document, Page, Text, View, StyleSheet, PDFViewer, Image } from "@react-pdf/renderer";

const styles = StyleSheet.create({
  page: {
    paddingTop: 30,
    paddingRight: 30,
    paddingBottom: 50, // Pastikan padding bawah cukup untuk footer
    paddingLeft: 30,
    fontSize: 11,
    fontFamily: "Helvetica"
  },
  headerContainer: { flexDirection: "row", alignItems: "center", marginBottom: 5 },
  logo: { width: 80, height: 80, marginRight: 10, marginLeft: 5 },
  headerText: { flex: 1, textAlign: "center" },
  boldTitle: { fontSize: 14, fontFamily: "Helvetica-Bold" },
  normalText: { fontSize: 10 },
  headerLine: { borderBottomWidth: 2, borderColor: "#000", marginTop: 5, marginBottom: 15 },
  table: {
    width: "100%",
  },
  tableRow: {
    flexDirection: "row",
  },
  tableCellHeader: {
    padding: 5,
    paddingVertical: 10,
    fontSize: 10,
    fontFamily: "Helvetica-Bold",
    textAlign: "center",
    backgroundColor: '#C5C7BC',
  },
  tableCell: {
    padding: 4,
    fontSize: 9,
    textAlign: "center",
  },
  colNo: { width: "5%" },
  colTgl: { width: "13%" },
  colJam: { width: "8%" },
  colNama: { width: "17%" },
  colHp: { width: "14%" },
  colAsal: { width: "18%" },
  colKeperluan: { width: "25%" },
  info: { flexDirection: "column", marginBottom: 10 },
  infoRow: { flexDirection: "row", marginBottom: 2 },
  infoCellLabel: { width: "20%", fontWeight: "bold", fontSize: 10 },
  infoCellColon: { width: "3%", textAlign: "center", fontSize: 10 },
  infoCellData: { width: "78%", fontSize: 10 },

  // --- STYLE FOOTER YANG DIPERBARUI ---
  footer: {
    position: 'absolute',
    bottom: 30,
    left: 0,
    right: 0,
    textAlign: 'center',
    fontSize: 10,
    color: 'black',
  },

  tanggalCetak: {
     position: 'absolute', bottom: 20, right: 30, fontSize: 9, color: 'black'
  }
});

export const GenerateBukuTamuPdf = ({ logoSrc, dataTamu, tanggalFilter, alamat, orientation}) => {
  const today = new Date();
  const tanggalCetak = `${today.getDate()}-${today.getMonth() + 1}-${today.getFullYear()}`;

  return (
      <Document>
        <Page size="A4" orientation={orientation} style={styles.page} wrap>
          {/* Header dokumen yang akan diulang di setiap halaman */}
          <View fixed>
            <View style={styles.headerContainer}>
              <Image src={logoSrc} style={styles.logo} />
              <View style={styles.headerText}>
                <Text style={styles.boldTitle}>BUKU TAMU</Text>
                <Text style={styles.boldTitle}>KANTOR KEMENTERIAN AGAMA KOTA MEDAN</Text>
                <Text style={styles.boldTitle}>TAHUN {today.getFullYear()}</Text>
                <View style={{ height: 3, width: '100%' }}></View>
                <Text style={styles.normalText}>{alamat}</Text>
                <Text style={styles.normalText}>HP. 085148264910 Email:kantor@kemenagkotamedan.com</Text>
                <Text style={styles.normalText}>Website: www.kemenagkotamedan.com</Text>
              </View>
            </View>
            <View style={styles.headerLine} />
            <View style={styles.info}>
              <View style={styles.infoRow}>
                <Text style={styles.infoCellLabel}>Tanggal</Text>
                <Text style={styles.infoCellColon}>:</Text>
                <Text style={styles.infoCellData}>{tanggalFilter}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoCellLabel}>Jumlah Tamu</Text>
                <Text style={styles.infoCellColon}>:</Text>
                <Text style={styles.infoCellData}>{dataTamu.length}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoCellLabel}>Jenis Buku Tamu</Text>
                <Text style={styles.infoCellColon}>:</Text>
                <Text style={styles.infoCellData}>Harian</Text>
              </View>
            </View>
          </View>

          {/* Tabel Data */}
          <View style={styles.table}>
            {/* Header Tabel */}
            <View style={styles.tableRow} fixed>
              <View style={[styles.colNo, styles.tableCellHeader, { borderWidth: 1, borderBottomWidth: 1, borderRightWidth: 0 }]}><Text>No</Text></View>
              <View style={[styles.colTgl, styles.tableCellHeader, { borderWidth: 1, borderBottomWidth: 1, borderRightWidth: 0 }]}><Text>Hari/Tgl</Text></View>
              <View style={[styles.colJam, styles.tableCellHeader, { borderWidth: 1, borderBottomWidth: 1, borderRightWidth: 0 }]}><Text>Jam</Text></View>
              <View style={[styles.colNama, styles.tableCellHeader, { borderWidth: 1, borderBottomWidth: 1, borderRightWidth: 0 }]}><Text>Nama Tamu</Text></View>
              <View style={[styles.colHp, styles.tableCellHeader, { borderWidth: 1, borderBottomWidth: 1, borderRightWidth: 0 }]}><Text>No HP</Text></View>
              <View style={[styles.colAsal, styles.tableCellHeader, { borderWidth: 1, borderBottomWidth: 1, borderRightWidth: 0 }]}><Text>Asal/Instansi</Text></View>
              <View style={[styles.colKeperluan, styles.tableCellHeader, { borderWidth: 1, borderBottomWidth: 1 }]}><Text>Keperluan</Text></View>
            </View>

            {/* Data Tamu */}
            {dataTamu.map((tamu, index) => (
              <View key={index} style={styles.tableRow} wrap={false}>
                <View style={[styles.colNo, styles.tableCell, { borderLeftWidth: 1, borderBottomWidth: 1, }]}><Text>{index + 1}</Text></View>
                <View style={[styles.colTgl, styles.tableCell, { borderLeftWidth: 1, borderBottomWidth: 1, }]}><Text>{tamu.tanggal}</Text></View>
                <View style={[styles.colJam, styles.tableCell, { borderLeftWidth: 1, borderBottomWidth: 1, }]}><Text>{tamu.jam}</Text></View>
                <View style={[styles.colNama, styles.tableCell, { borderLeftWidth: 1, borderBottomWidth: 1, }]}><Text>{tamu.nama}</Text></View>
                <View style={[styles.colHp, styles.tableCell, { borderLeftWidth: 1, borderBottomWidth: 1, }]}><Text>{tamu.noHp}</Text></View>
                <View style={[styles.colAsal, styles.tableCell, { borderLeftWidth: 1, borderBottomWidth: 1, }]}><Text>{tamu.asal}</Text></View>
                <View style={[styles.colKeperluan, styles.tableCell, { borderLeftWidth: 1, borderRightWidth: 1, borderBottomWidth: 1, }]}><Text>{tamu.keperluan}</Text></View>
              </View>
            ))}
          </View>

          <Text style={styles.tanggalCetak} fixed>Dicetak pada: {tanggalCetak}</Text>

          {/* --- FOOTER DENGAN NOMOR HALAMAN --- */}
          <Text
            style={styles.footer}
            render={({ pageNumber }) => `${pageNumber}`}
            fixed
          />
        </Page>
      </Document>
  );
};