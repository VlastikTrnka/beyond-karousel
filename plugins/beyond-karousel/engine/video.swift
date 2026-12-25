// Videoslidy bez instalace čehokoli: stříhá a skládá přes AVFoundation, která je v každém Macu.
//   swift video.swift snimky <projekt>                          z každého videa jeden obrázek pro náhled, ohlídá časy
//   swift video.swift slidy <projekt> <zprava.json> <masky>     mp4 1080x1350: video pod průhledné místo v PNG, zvuk zůstává
import AVFoundation
import AppKit

struct Slide { let cislo: Int, soubor: String, od: Double, do_: Double?, klic: String }
struct Potiz: Error { let t: String }

func cas(_ x: Any?) -> Double? { // 72, "72", "1:12", "1:02:03,5"
  if let n = x as? NSNumber { return n.doubleValue }
  guard let s = x as? String else { return nil }
  let d = s.replacingOccurrences(of: ",", with: ".").split(separator: ":").map { Double($0.trimmingCharacters(in: .whitespaces)) }
  if d.isEmpty || d.contains(where: { $0 == nil }) { return nil }
  return d.reduce(0) { $0 * 60 + $1! }
}
func nacti(_ projekt: String) throws -> [Slide] {
  let s = try String(contentsOfFile: projekt + "/obsah.js", encoding: .utf8)
  guard let r = s.range(of: "window\\.KAROUSEL\\s*=\\s*", options: .regularExpression) else { throw Potiz(t: "obsah.js nejde přečíst") }
  let t = s[r.upperBound...].trimmingCharacters(in: CharacterSet(charactersIn: "; \n\r\t"))
  guard let k = (try? JSONSerialization.jsonObject(with: Data(t.utf8))) as? [String: Any], let slidy = k["slidy"] as? [[String: Any]] else { throw Potiz(t: "obsah.js není platný JSON") }
  return slidy.enumerated().compactMap { i, x in
    guard let v = x["video"] as? [String: Any], let f = v["f"] as? String else { return nil }
    let odText = (v["od"] as? String) ?? (v["od"] as? NSNumber)?.stringValue ?? "0"
    let klic = (f + "@" + odText).replacingOccurrences(of: "[^\\p{L}\\p{N}._@-]", with: "-", options: .regularExpression)
    return Slide(cislo: i + 1, soubor: projekt + "/videa/" + f, od: cas(v["od"]) ?? 0, do_: cas(v["do"]), klic: klic)
  }
}
func rozsah(_ s: Slide, _ a: AVAsset) throws -> CMTimeRange {
  let d = CMTimeGetSeconds(a.duration), konec = s.do_ ?? d
  if s.od >= d || konec > d + 0.5 { throw Potiz(t: "video má jen \(Int(d)) s, čas od \(Int(s.od)) do \(Int(konec)) v něm není") }
  let delka = min(konec, d) - s.od
  if delka < 3 { throw Potiz(t: "úsek videa je kratší než 3 s") }
  if delka > 60.05 { throw Potiz(t: "úsek má \(Int(delka)) s, Instagram bere v karouselu nejvýš 60 s na slide") }
  return CMTimeRange(start: CMTime(seconds: s.od, preferredTimescale: 600), duration: CMTime(seconds: delka, preferredTimescale: 600))
}
func otevri(_ s: Slide) throws -> (AVURLAsset, AVAssetTrack) {
  guard FileManager.default.fileExists(atPath: s.soubor) else { throw Potiz(t: "chybí video „\((s.soubor as NSString).lastPathComponent)“") }
  let a = AVURLAsset(url: URL(fileURLWithPath: s.soubor), options: [AVURLAssetPreferPreciseDurationAndTimingKey: true])
  guard let t = a.tracks(withMediaType: .video).first else { throw Potiz(t: "„\((s.soubor as NSString).lastPathComponent)“ Mac neumí přečíst jako video, chtěj mp4 nebo mov") }
  return (a, t)
}
func snimky(_ p: String) throws -> Int {
  var zle = 0; let kam = p + "/_system/video", fm = FileManager.default
  for s in try nacti(p) {
    do {
      let (a, _) = try otevri(s), r = try rozsah(s, a), ven = kam + "/" + s.klic + ".jpg"
      if let x = try? fm.attributesOfItem(atPath: ven)[.modificationDate] as? Date, let y = try? fm.attributesOfItem(atPath: s.soubor)[.modificationDate] as? Date, x > y { continue }
      try? fm.createDirectory(atPath: kam, withIntermediateDirectories: true)
      let g = AVAssetImageGenerator(asset: a); g.appliesPreferredTrackTransform = true
      g.requestedTimeToleranceBefore = .zero; g.requestedTimeToleranceAfter = CMTime(seconds: 0.5, preferredTimescale: 600)
      if #available(macOS 15.0, *) { g.dynamicRangePolicy = .forceSDR }
      let o = try g.copyCGImage(at: CMTimeAdd(r.start, CMTime(seconds: 0.6, preferredTimescale: 600)), actualTime: nil)
      try NSBitmapImageRep(cgImage: o).representation(using: .jpeg, properties: [.compressionFactor: 0.9])!.write(to: URL(fileURLWithPath: ven))
    } catch let e as Potiz { zle += 1; print("CHYBA: slide \(s.cislo): \(e.t)") }
      catch { zle += 1; print("CHYBA: slide \(s.cislo): video nejde otevřít (\(error.localizedDescription))") }
  }
  return zle
}
func slidy(_ p: String, _ zprava: String, _ masky: String) throws -> Int {
  guard let z = (try? JSONSerialization.jsonObject(with: Data(contentsOf: URL(fileURLWithPath: zprava)))) as? [String: Any], let R = z["slidy"] as? [[String: Any]] else { throw Potiz(t: "chybí měření slidů") }
  var zle = 0; let platno = CGSize(width: 1080, height: 1350)
  for s in try nacti(p) {
    do {
      guard let b = R.first(where: { ($0["slide"] as? NSNumber)?.intValue == s.cislo })?["video"] as? [String: Any] else { continue } // varianta video nepoužívá
      func c(_ k: String) -> CGFloat { CGFloat((b[k] as? NSNumber)?.doubleValue ?? 0) }
      let (a, t) = try otevri(s), r = try rozsah(s, a), jm = String(format: "%02d", s.cislo)
      guard let maska = NSImage(contentsOfFile: "\(masky)/\(jm).png")?.cgImage(forProposedRect: nil, context: nil, hints: nil) else { throw Potiz(t: "chybí podklad slidu") }
      // natočení z telefonu, pak zvětšit na místo ve slidu a posunout podle výřezu (stejně jako object-fit: cover)
      let ram = CGRect(origin: .zero, size: t.naturalSize).applying(t.preferredTransform), sir = abs(ram.width), vys = abs(ram.height)
      let m = max(c("w") / sir, c("h") / vys), fx = c("fx") / 100, fy = c("fy") / 100, zoom = max(1, c("zoom"))
      var tx = t.preferredTransform.concatenating(CGAffineTransform(translationX: -ram.minX, y: -ram.minY)).concatenating(CGAffineTransform(scaleX: m, y: m))
      tx = tx.concatenating(CGAffineTransform(translationX: (c("w") - sir * m) * fx, y: (c("h") - vys * m) * fy))
      let ox = c("w") * fx, oy = c("h") * fy
      tx = tx.concatenating(CGAffineTransform(translationX: -ox, y: -oy)).concatenating(CGAffineTransform(scaleX: zoom, y: zoom)).concatenating(CGAffineTransform(translationX: ox + c("x"), y: oy + c("y")))
      let vrstva = AVMutableVideoCompositionLayerInstruction(assetTrack: t); vrstva.setTransform(tx, at: .zero)
      let i = AVMutableVideoCompositionInstruction(); i.timeRange = CMTimeRange(start: .zero, duration: a.duration); i.layerInstructions = [vrstva]
      let vc = AVMutableVideoComposition(); vc.renderSize = platno; vc.instructions = [i]
      let fps = t.nominalFrameRate; vc.frameDuration = CMTime(value: 1, timescale: fps > 0 && fps < 27 ? 25 : 30)
      vc.colorPrimaries = AVVideoColorPrimaries_ITU_R_709_2; vc.colorTransferFunction = AVVideoTransferFunction_ITU_R_709_2; vc.colorYCbCrMatrix = AVVideoYCbCrMatrix_ITU_R_709_2
      let cele = CALayer(), vid = CALayer(), nad = CALayer(); for l in [cele, vid, nad] { l.frame = CGRect(origin: .zero, size: platno) }
      nad.contents = maska; cele.addSublayer(vid); cele.addSublayer(nad)
      vc.animationTool = AVVideoCompositionCoreAnimationTool(postProcessingAsVideoLayer: vid, in: cele)
      guard let e = AVAssetExportSession(asset: a, presetName: AVAssetExportPresetHighestQuality) else { throw Potiz(t: "video nejde vyrobit") }
      let ven = URL(fileURLWithPath: "\(p)/hotovo/\(jm).mp4"); try? FileManager.default.removeItem(at: ven)
      e.outputURL = ven; e.outputFileType = .mp4; e.timeRange = r; e.videoComposition = vc; e.shouldOptimizeForNetworkUse = true
      let cekej = DispatchSemaphore(value: 0); e.exportAsynchronously { cekej.signal() }; cekej.wait()
      if e.status != .completed { throw Potiz(t: "video se nevyrobilo (\(e.error?.localizedDescription ?? "neznámá chyba"))") }
    } catch let e as Potiz { zle += 1; print("CHYBA: slide \(s.cislo): \(e.t)") }
  }
  return zle
}
let a = CommandLine.arguments
do {
  var zle = 0
  switch a.count > 2 ? a[1] : "" {
  case "snimky": zle = try snimky(a[2])
  case "slidy" where a.count > 4: zle = try slidy(a[2], a[3], a[4])
  default: print("CHYBA: použití: video.swift snimky|slidy <projekt> …"); zle = 1
  }
  exit(zle == 0 ? 0 : 1)
} catch let e as Potiz { print("CHYBA: " + e.t); exit(1) } catch { print("CHYBA: \(error.localizedDescription)"); exit(1) }
